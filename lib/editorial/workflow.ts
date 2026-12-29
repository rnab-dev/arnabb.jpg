import { coordinatePublication } from "../publication/coordination";
import mongoose, { type Model } from "mongoose";
import Trail from "../db/models/Trail";
import Journal from "../db/models/JournalEntry";
import PhotoModel from "../db/models/Photo";
import { requireAdmin } from "../auth/session";
import { connectToDatabase } from "../db/mongoose";
import { publishedHomepageUses } from "../homepage/server";
import { journalInlineSources } from "../publication/policy";
import { revalidatePhotoPublication } from "../publication/server";
import { revalidatePath } from "../publication/invalidation";
import {
	revisionFilter,
	validRevision,
	draftRevisionUpdate,
} from "./revisions";
import {
	contentError,
	fromRecord,
	contentPhotoKeys,
	type Kind,
	type ContentDraft,
	type JournalDraft,
} from "./content";
import type { Photo } from "../../types";
interface ContentRecord {
	_id: mongoose.Types.ObjectId;
	slug: string;
	title?: string;
	name?: string;
	status: string;
	publishedAt?: Date;
	revision?: number;
	editorialDraft?: ContentDraft;
	previousPublished?: unknown;
	[key: string]: unknown;
}
const model = (kind: Kind) =>
	(kind === "trails" ? Trail : Journal) as unknown as Model<ContentRecord>;
function validKind(kind: unknown): kind is Kind {
	return kind === "trails" || kind === "journal";
}
export async function contentPhotos(
	kind: Kind,
	draft: ContentDraft,
	publishedOnly = false,
) {
	const ids = contentPhotoKeys(kind, draft);
	const sources =
		kind === "journal"
			? journalInlineSources((draft as JournalDraft).body).filter(
					(source) => !source.startsWith("photo:"),
				)
			: [];
	const docs = await PhotoModel.find({
		$or: [{ _id: { $in: ids } }, { src: { $in: sources } }],
		...(publishedOnly ? { status: "PUBLISHED" } : {}),
	}).lean();
	const photos = docs.map((doc) => ({
		...JSON.parse(JSON.stringify(doc)),
		id: String(doc._id),
		databaseId: String(doc._id),
		_id: String(doc._id),
		published: doc.status === "PUBLISHED",
		status: doc.status ?? "DRAFT",
	})) as (Photo & { _id: string; status: string })[];
	return {
		photos,
		missing: [
			...ids.filter((id) => !photos.some((photo) => photo.id === id)),
			...sources.filter(
				(source) => !photos.some((photo) => photo.src === source),
			),
		],
	};
}
export async function editorialDependencyError(
	kind: Kind,
	draft: ContentDraft,
	publishing: boolean,
) {
	const error = contentError(kind, draft, publishing);
	if (error) return error;
	const { missing } = await contentPhotos(kind, draft, publishing);
	if (missing.length)
		return `Missing or ${publishing ? "unpublished" : "unavailable"} photographs: ${missing.join(", ")}`;
	if (kind === "journal" && (draft as JournalDraft).relatedTrailId) {
		const query: { _id: string; status?: "PUBLISHED" } = {
			_id: (draft as JournalDraft).relatedTrailId,
			...(publishing ? { status: "PUBLISHED" } : {}),
		};
		if (!(await Trail.exists(query)))
			return "Related trail is missing or unpublished.";
	}
	return null;
}
function liveFields(kind: Kind, draft: ContentDraft) {
	const canonical = fromRecord(kind, draft) as unknown as Record<
		string,
		unknown
	>;
	delete canonical.version;
	return {
		...canonical,
		date: canonical.date ? new Date(String(canonical.date)) : null,
		coverImage: canonical.coverImage || null,
		...(kind === "journal"
			? { relatedTrailId: canonical.relatedTrailId || null }
			: {}),
	};
}
function refresh(kind: Kind, slug: string) {
	revalidatePath(`/admin/${kind}`);
	revalidatePath("/admin");
	revalidatePath(`/${kind}/${slug}`);
	revalidatePhotoPublication();
}
export async function saveContentDraft(
	kind: Kind,
	id: string,
	input: unknown,
	revision: number,
) {
	await requireAdmin();
	if (!validKind(kind) || !validRevision(revision))
		return { error: "Invalid editorial revision." };
	const error = contentError(kind, input);
	if (error) return { error };
	await connectToDatabase();
	const draft = fromRecord(kind, input as object);
	const dependency = await editorialDependencyError(kind, draft, false);
	if (dependency) return { error: dependency };
	const Model = model(kind);
	try {
		if (!id) {
			if (revision !== 0) return { error: "Invalid new-content revision." };
			const created = await Model.create({
				slug: draft.slug,
				...(kind === "trails"
					? { name: draft["name"] }
					: { title: draft["title"] }),
				status: "DRAFT",
				editorialDraft: draft,
				revision: 1,
			});
			revalidatePath(`/admin/${kind}`);
			return { id: String(created._id), revision: 1 };
		}
		if (!mongoose.isValidObjectId(id)) return { error: "Invalid content ID." };
		const record = await Model.findById(id).lean();
		if (!record) return { error: "Content not found." };
		if (
			(record.publishedAt || record.status === "PUBLISHED") &&
			draft.slug !== record.slug
		)
			return { error: "Previously published URL slugs are fixed." };
		if (await Model.exists({ _id: { $ne: id }, slug: draft.slug }))
			return { error: "That slug is already reserved." };
		const result = await Model.updateOne(
			revisionFilter(id, revision),
			draftRevisionUpdate(draft),
		);
		if (!result.modifiedCount)
			return { error: "A newer revision exists. Reload before saving." };
		revalidatePath(`/admin/${kind}`);
		return { id, revision: revision + 1 };
	} catch {
		return {
			error:
				"Draft save failed or outcome is uncertain. Reload before retrying; the original content has been retained.",
		};
	}
}
export async function publishContent(kind: Kind, id: string, revision: number) {
 await requireAdmin();
 return coordinatePublication(() => publishContentChecked(kind, id, revision));
}
async function publishContentChecked(kind: Kind, id: string, revision: number) {
	await requireAdmin();
	if (
		!validKind(kind) ||
		!mongoose.isValidObjectId(id) ||
		!validRevision(revision) ||
		revision < 1
	)
		return { error: "Save a valid draft first." };
	await connectToDatabase();
	const Model = model(kind);
	const record = await Model.findById(id).lean();
	if (!record || record.revision !== revision)
		return { error: "Revision conflict. Reload before publishing." };
	if (!record.editorialDraft) return { error: "Save an editable draft first." };
	const draft = record.editorialDraft;
	const error = await editorialDependencyError(kind, draft, true);
	if (error) return { error };
	if (
		(record.publishedAt || record.status === "PUBLISHED") &&
		draft.slug !== record.slug
	)
		return { error: "Published URLs cannot change." };
	if (await Model.exists({ _id: { $ne: id }, slug: draft.slug }))
		return { error: "That slug is already reserved." };
	try {
		const result = await Model.updateOne(
			{ _id: id, revision },
			{
				$set: {
					...liveFields(kind, draft),
					status: "PUBLISHED",
        publishedRevision: revision+1,
					publishedAt: record.publishedAt ?? new Date(),
					previousPublished:
						record.status === "PUBLISHED"
							? fromRecord(kind, record)
							: record.previousPublished,
				},
				$inc: { revision: 1 },
			},
			{ runValidators: true },
		);
		if (!result.modifiedCount)
			return { error: "Revision conflict. Nothing was published." };
		refresh(kind, record.slug);
		refresh(kind, draft.slug);
		return { revision: revision + 1 };
	} catch {
		return {
			error:
				"Publication failed or outcome is uncertain. Reload to check the current revision.",
		};
	}
}
export async function unpublishContent(
	kind: Kind,
	id: string,
	revision: number,
) {
 await requireAdmin();
 return coordinatePublication(() => unpublishContentChecked(kind, id, revision));
}
async function unpublishContentChecked(
	kind: Kind,
	id: string,
	revision: number,
) {
	await requireAdmin();
	if (
		!validKind(kind) ||
		!mongoose.isValidObjectId(id) ||
		!validRevision(revision)
	)
		return { error: "Invalid content revision." };
	await connectToDatabase();
	const Model = model(kind);
	const record = await Model.findById(id).lean();
	if (!record) return { error: "Content not found." };
	if (await publishedHomepageUses(kind, record.slug))
		return { error: "Remove this content from the published homepage first." };
	if (
		kind === "trails" &&
		(await Journal.exists({ relatedTrailId: id, status: "PUBLISHED" }))
	)
		return { error: "Unpublish related journal entries first." };
	const result = await Model.updateOne(revisionFilter(id, revision), {
		$set: { status: "DRAFT" },
		$inc: { revision: 1 },
	});
	if (!result.modifiedCount)
		return { error: "Revision conflict. Reload before unpublishing." };
	refresh(kind, record.slug);
	return { revision: revision + 1 };
}
export async function loadContentEditor(kind: Kind, id = "") {
	await requireAdmin();
	if (!validKind(kind)) throw new Error("Invalid editor");
	await connectToDatabase();
	if (id && !mongoose.isValidObjectId(id)) return null;
	const record = id ? await model(kind).findById(id).lean() : null;
	if (id && !record) return null;
	const draft = record?.editorialDraft ?? (record ? await liveContentDraft(kind,record) : fromRecord(kind,{}));
	const error = record ? contentError(kind, draft) : null;
	const photos = error ? [] : (await contentPhotos(kind, draft)).photos;
	const trails =
		kind === "journal"
			? await Trail.find({ status: "PUBLISHED" })
					.select("name")
					.sort({ name: 1 })
					.limit(200)
					.lean()
			: [];
	return {
		id,
		revision: record?.revision ?? 0,
		status: record?.status ?? "DRAFT",
		draft: JSON.parse(JSON.stringify(draft)) as ContentDraft,
		photos,
		trails: trails.map((trail) => ({
			id: String(trail._id),
			name: trail.name,
		})),
		error,
	};
}
export async function loadContentPreview(
	kind: Kind,
	id: string,
	revision: number,
) {
	await requireAdmin();
	if (
		!validKind(kind) ||
		!mongoose.isValidObjectId(id) ||
		!validRevision(revision)
	)
		return { error: "Invalid preview request." };
	const state = await loadContentEditor(kind, id);
	if (!state || state.revision !== revision)
		return { error: "Saved revision changed. Reload the editor." };
	const error = await editorialDependencyError(kind, state.draft, false);
	if (error) return { error };
	return { state };
}

export async function liveContentDraft(kind:Kind,record:object){
 const draft=fromRecord(kind,record);
 if(kind==="trails"){
  const trail=draft as import("./content").TrailDraft;
  if(!trail.coverImage&&!trail.photoIds.length&&!trail.chapters.length){
   const items=await PhotoModel.find({trailId:(record as {_id:unknown})._id}).sort({sortOrder:1,_id:1}).select("_id").limit(501).lean();
   if(items.length>500)throw new Error("Legacy trail exceeds the safe editing limit. Review its sequence before editing.");
   trail.photoIds=items.map(photo=>String(photo._id));
  }
 }
 return draft;
}
