"use server";
import { coordinatePublication } from "../../../../lib/publication/coordination";
import mongoose from "mongoose";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import Project from "../../../../lib/db/models/Project";
import { projects as legacy } from "../../../../lib/data/projects";
import { publishedHomepageUses } from "../../../../lib/homepage/server";
import {
	seriesError,
	draftFromRecord,
	revisionFilter,
	type SeriesDraft,
} from "../../../../lib/series/composition";
import {
	seriesDependencyError,
	resolveSeriesPhotos,
} from "../../../../lib/series/server";
import { revalidatePath } from "../../../../lib/publication/invalidation";
function refresh(slug: string) {
	for (const path of [
		"/admin/projects",
		"/admin",
		"/work",
		`/work/${slug}`,
		"/",
	])
		revalidatePath(path);
	revalidatePath("/photo/[slug]", "page");
}
export async function createProjectAction(input: unknown) {
	await requireAdmin();
	const error = seriesError(input);
	if (error) return { error };
	const data = input as SeriesDraft;
	await connectToDatabase();
	if (legacy.some((project) => project.slug === data.slug))
		return {
			error:
				"This slug belongs to an intentional legacy exhibition. Migration requires founder approval.",
		};
	const dependency = await seriesDependencyError(data, false);
	if (dependency) return { error: dependency };
	try {
		const draft = draftFromRecord(data as unknown as Record<string, unknown>);
		const created = await Project.create({
			title: draft.title,
			slug: draft.slug,
			status: "DRAFT",
			editorialDraft: draft,
			revision: 1,
		});
		refresh(draft.slug);
		return { success: true, id: String(created._id), revision: 1 };
	} catch {
		return {
			error: "Unable to create draft. Its slug may already be reserved.",
		};
	}
}
export async function updateProjectAction(
	id: string,
	data: SeriesDraft,
	revision?: number,
) {
	await requireAdmin();
	const error = seriesError(data);
	if (error) return { error };
	if (
		!mongoose.isValidObjectId(id) ||
		!Number.isSafeInteger(revision) ||
		revision < 0
	)
		return { error: "Invalid series or revision. Reload the editor." };
	await connectToDatabase();
	const record = await Project.findById(id).lean();
	if (!record) return { error: "Series not found." };
	if (
		(record.publishedAt ||
			record.status === "PUBLISHED" ||
			legacy.some((project) => project.slug === record.slug)) &&
		data.slug !== record.slug
	)
		return { error: "Published and legacy-owned URL slugs are fixed." };
	if (
		data.slug !== record.slug &&
		legacy.some((project) => project.slug === data.slug)
	)
		return { error: "This slug belongs to a legacy exhibition." };
	if (await Project.exists({ _id: { $ne: id }, slug: data.slug }))
		return { error: "That URL slug is already reserved." };
	const dependency = await seriesDependencyError(data, false);
	if (dependency) return { error: dependency };
	const draft = draftFromRecord(data as unknown as Record<string, unknown>);
	const result = await Project.updateOne(revisionFilter(id, revision), {
		$set: { editorialDraft: draft },
		$inc: { revision: 1 },
	});
	if (!result.modifiedCount)
		return { error: "A newer series revision exists. Reload before saving." };
	revalidatePath("/admin/projects");
	return { success: true, revision: revision + 1 };
}
export async function publishSeriesAction(id: string, revision: number) {
 await requireAdmin();
 return coordinatePublication(() => publishSeriesActionChecked(id, revision));
}
async function publishSeriesActionChecked(id: string, revision: number) {
	await requireAdmin();
	if (
		!mongoose.isValidObjectId(id) ||
		!Number.isSafeInteger(revision) ||
		revision < 1
	)
		return { error: "Save a draft first." };
	await connectToDatabase();
	const record = await Project.findById(id).lean();
	if (!record || record.revision !== revision)
		return { error: "Revision conflict. Reload before publishing." };
  if (!record.editorialDraft) return { error: "Save an editable draft before publishing." };
	const draft = record.editorialDraft;
	const error = await seriesDependencyError(draft, true);
	if (error) return { error };
	if (
		(record.publishedAt ||
			record.status === "PUBLISHED" ||
			legacy.some((project) => project.slug === record.slug)) &&
		record.slug !== draft.slug
	)
		return { error: "The published URL cannot change." };
	if (
		draft.slug !== record.slug &&
		legacy.some((project) => project.slug === draft.slug)
	)
		return { error: "Legacy slug ownership must be resolved first." };
	if (await Project.exists({ _id: { $ne: id }, slug: draft.slug }))
		return { error: "That URL slug is already reserved." };
	const { find } = await resolveSeriesPhotos(draft, true);
	const ref = (key: string) =>
		key ? { _id: find(key)._id, slug: find(key).slug } : undefined;
	const storyBlocks = draft.storyBlocks.map((block) => ({
		...block,
		...(block.image ? { image: ref(block.image) } : {}),
		...(block.dominant ? { dominant: ref(block.dominant) } : {}),
		...(block.supporting ? { supporting: ref(block.supporting) } : {}),
		...(block.images ? { images: block.images.map(ref) } : {}),
	}));
	const previous =
		record.status === "PUBLISHED"
			? { ...draftFromRecord(record), status: record.status }
			: record.previousPublished;
	const result = await Project.updateOne(
		{ _id: id, revision },
		{
			$set: {
				...draft,
				primary: find(draft.primary)._id,
				secondaries: draft.secondaries.map((key) => find(key)._id),
				storyBlocks,
				status: "PUBLISHED",
        publishedRevision: revision+1,
				publishedAt: record.publishedAt ?? new Date(),
				previousPublished: previous,
			},
			$inc: { revision: 1 },
		},
		{ runValidators: true },
	);
	if (!result.modifiedCount)
		return { error: "Revision conflict. Nothing was published." };
	refresh(record.slug);
	refresh(draft.slug);
	return { success: true, revision: revision + 1 };
}
export async function unpublishSeriesAction(id: string, revision: number) {
 await requireAdmin();
 return coordinatePublication(() => unpublishSeriesActionChecked(id, revision));
}
async function unpublishSeriesActionChecked(id: string, revision: number) {
	await requireAdmin();
	if (
		!mongoose.isValidObjectId(id) ||
		!Number.isSafeInteger(revision) ||
		revision < 0
	)
		return { error: "Invalid series revision." };
	await connectToDatabase();
	const record = await Project.findById(id).lean();
	if (!record) return { error: "Series not found." };
	if (await publishedHomepageUses("series", record.slug))
		return { error: "Remove this series from the published homepage first." };
	const result = await Project.updateOne(revisionFilter(id, revision), {
		$set: { status: "DRAFT" },
		$inc: { revision: 1 },
	});
	if (!result.modifiedCount)
		return { error: "Revision conflict. Reload the editor." };
	refresh(record.slug);
	return { success: true, revision: revision + 1 };
}
export async function deleteProjectAction(_id: string) {
	await requireAdmin();
	return {
		error:
			"Series deletion is disabled in the visual builder. Use the validated unpublish operation.",
	};
}
