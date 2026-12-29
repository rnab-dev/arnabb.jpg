import { presentBlock } from "./presentation";
import mongoose from "mongoose";
import PhotoModel from "../db/models/Photo";
import ProjectModel from "../db/models/Project";
import { requireAdmin } from "../auth/session";
import { connectToDatabase } from "../db/mongoose";
import {
	seriesError,
	seriesPhotoKeys,
	type SeriesDraft,
	draftFromRecord,
} from "./composition";
import type { Photo, Project, StoryBlock } from "../../types";
export async function resolveSeriesPhotos(
	draft: SeriesDraft,
	publishedOnly = false,
) {
	const keys = seriesPhotoKeys(draft);
	const docs = await PhotoModel.find({
		$or: [
			{ _id: { $in: keys.filter((key) => mongoose.isValidObjectId(key)) } },
			{ slug: { $in: keys } },
		],
		...(publishedOnly ? { status: "PUBLISHED" } : {}),
	}).lean();
	const photos = docs.map((doc) => ({
		...JSON.parse(JSON.stringify(doc)),
		id: String(doc._id),
		_id: String(doc._id),
		published: doc.status === "PUBLISHED",
    status: doc.status ?? "DRAFT",
	})) as (Photo & { _id: string; status: string })[];
	const find = (key: string) =>
		photos.find((photo) => mongoose.isValidObjectId(key) ? photo._id === key : photo.slug === key);
	const missing = keys.filter((key) => !find(key));
	return { photos, find, missing };
}
export async function seriesDependencyError(
	draft: SeriesDraft,
	publishedOnly: boolean,
) {
	const error = seriesError(draft, publishedOnly);
	if (error) return error;
	const result = await resolveSeriesPhotos(draft, publishedOnly);
	return result.missing.length
		? `Missing or ${publishedOnly ? "unpublished" : "unavailable"} photographs: ${result.missing.join(", ")}`
		: null;
}
export async function renderableSeries(draft: SeriesDraft, id: string) {
	const result = await resolveSeriesPhotos(draft);
	if (result.missing.length || !result.find(draft.primary)) return null;
	const primary = result.find(draft.primary);
  const blocks = draft.storyBlocks.map(block => presentBlock(block, result.photos));
  if (blocks.some(block => !block)) return null;
	return {
		project: {
			...draft,
			id: id as unknown as number,
			theme: draft.theme === "ochre" ? "yellow" : draft.theme,
			primary,
			secondaries: [
				result.find(draft.secondaries[0]) ?? primary,
				result.find(draft.secondaries[1]) ?? primary,
			],
			storyBlocks: blocks,
		} as Project,
		photos: result.photos,
	};
}
export async function loadSeriesPreview(id: string, revision: number) {
	await requireAdmin();
	if (!mongoose.isValidObjectId(id)) return { error: "Invalid series." };
	await connectToDatabase();
	const record = await ProjectModel.findById(id).lean();
	if (!record || (record.revision ?? 0) !== revision)
		return { error: "Saved revision changed. Reload the editor." };
	const draft = record.editorialDraft ?? draftFromRecord(record);
	const error = seriesError(draft, false);
	if (error) return { error };
	const result = await renderableSeries(draft, id);
	return result
		? { ...result }
		: { error: "Missing photographs. Review the composition." };
}
