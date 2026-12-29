"use server";
import { configError } from "../../../../lib/homepage/config";
import { seriesError } from "../../../../lib/series/composition";
import { contentError } from "../../../../lib/editorial/content";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import Homepage from "../../../../lib/db/models/Homepage";
import {
	loadDesk,
	checkReadiness,
	deskModel,
	type DeskOptions,
} from "../../../../lib/publication/desk";
import {
	isPublishingType,
	type PublishingType,
} from "../../../../lib/publication/readiness";
import { coordinatePublication } from "../../../../lib/publication/coordination";
import {
	revisionFilter,
	validRevision,
	draftRevisionUpdate,
} from "../../../../lib/editorial/revisions";
import { draftFromRecord } from "../../../../lib/series/composition";
import { revalidatePath } from "../../../../lib/publication/invalidation";
import mongoose from "mongoose";
export async function loadPublishingDesk(options: DeskOptions = {}) {
	return loadDesk(options);
}
export async function checkPublishingReadiness(
	type: PublishingType,
	id: string,
	revision?: number,
) {
	return checkReadiness(type, id, revision);
}
export async function checkPublishingPage(
	items: { type: PublishingType; id: string; revision: number | null }[],
) {
	await requireAdmin();
	if (!Array.isArray(items) || items.length > 21)
		throw new Error("Review up to 21 records at a time.");
	const results: Record<
		string,
		Awaited<ReturnType<typeof checkReadiness>>
	> = {};
	for (const item of items)
		results[`${item.type}:${item.id}`] = await checkReadiness(
			item.type,
			item.id,
			item.revision ?? undefined,
		);
	return results;
}
export async function publishFromDesk(
	type: PublishingType,
	id: string,
	revision: number | null,
	updatedAt: string,
) {
	await requireAdmin();
	if (!isPublishingType(type)) return { error: "Unsupported content type." };
	if (type === "photos") {
		if (
			!mongoose.isValidObjectId(id) ||
			!updatedAt ||
			!Number.isFinite(Date.parse(updatedAt))
		)
			return {
				error:
					"This photograph has no usable revision timestamp. Review it in the media editor.",
			};
		return coordinatePublication(async () => {
			await connectToDatabase();
			const photo = await deskModel("photos")
				.findOne({ _id: id, updatedAt: new Date(updatedAt) })
				.lean();
			if (!photo)
				return { error: "Photograph changed. Reload before publishing." };
			const { bulkUpdatePhotoStatusAction } = await import("../photos/actions");
			return bulkUpdatePhotoStatusAction([id], "PUBLISHED");
		});
	}
	if (!validRevision(revision))
		return { error: "A saved revision is required." };
	if (type === "homepage") {
		const { publishHomepage } = await import("../homepage/actions");
		return publishHomepage(revision);
	}
	if (type === "projects") {
		const { publishSeriesAction } = await import("../projects/actions");
		return publishSeriesAction(id, revision);
	}
	const { publishContent } = await import("../../../../lib/editorial/workflow");
	return publishContent(type, id, revision);
}
export async function discardDraft(
	type: PublishingType,
	id: string,
	revision: number,
) {
	await requireAdmin();
	if (!isPublishingType(type) || type === "photos" || !validRevision(revision))
		return { error: "Draft discard is not supported for this record." };
	await connectToDatabase();
	try {
		if (type === "homepage") {
			const record = await Homepage.findById("homepage").lean();
			if (!record?.published)
				return { error: "There is no published snapshot to restore." };
			if (configError(record.published))
				return {
					error:
						"The current published snapshot needs manual review before draft restoration.",
				};
			const result = await Homepage.updateOne(
				{ _id: "homepage", revision },
				{
					$set: { draft: structuredClone(record.published) },
					$inc: { revision: 1 },
				},
			);
			if (!result.modifiedCount)
				return { error: "Revision conflict. Reload before discarding." };
		} else {
			if (!mongoose.isValidObjectId(id))
				return { error: "Invalid content identifier." };
			const Model = deskModel(type);
			const record = await Model.findById(id).lean();
			if (record?.status !== "PUBLISHED")
				return { error: "Discard requires a current published snapshot." };
			const { liveContentDraft } = await import(
				"../../../../lib/editorial/workflow"
			);
			const snapshot =
				type === "projects"
					? draftFromRecord(record)
					: await liveContentDraft(type, record);
			const invalid =
				type === "projects"
					? seriesError(snapshot)
					: contentError(type, snapshot);
			if (invalid)
				return {
					error: `Published snapshot cannot be restored automatically: ${invalid}`,
				};
			// Restore only the current live fields; no invented historical rollback.
			const result = await Model.updateOne(
				revisionFilter(id, revision),
				draftRevisionUpdate(snapshot),
			);
			if (!result.modifiedCount)
				return { error: "Revision conflict. Reload before discarding." };
		}
		revalidatePath("/admin/publishing");
		revalidatePath(
			type === "homepage" ? "/admin/homepage" : `/admin/${type}/${id}`,
		);
		return { success: true };
	} catch {
		return {
			error:
				"Draft was not restored or outcome is uncertain. Reload before retrying.",
		};
	}
}

export async function refreshPublicViews() {
	await requireAdmin();
	const { revalidatePhotoPublication } = await import(
		"../../../../lib/publication/server"
	);
	revalidatePhotoPublication();
	revalidatePath("/admin/publishing");
	return { success: true };
}
