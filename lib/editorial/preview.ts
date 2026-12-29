import TrailModel from "../db/models/Trail";
import { mapJournalDoc, mapTrailDoc } from "../data/queries";
import {
	fromRecord,
	type Kind,
	type TrailDraft,
	type JournalDraft,
} from "./content";
import { loadContentPreview } from "./workflow";
export async function editorialPreview(
	kind: Kind,
	id: string,
	revision: number,
) {
	const result = await loadContentPreview(kind, id, revision);
	if (result.error) return { error: result.error };
	const { state } = result;
	const draft = state.draft;
	const photos = state.photos;
	if (kind === "trails") {
		const trail = draft as TrailDraft;
		const mapped = mapTrailDoc({
			...fromRecord(kind, draft),
			_id: id,
			date: trail.date ? new Date(trail.date) : null,
			status: "DRAFT",
		});
		const cover = trail.coverImage
			? (photos.find((photo) => photo.id === trail.coverImage) ?? null)
			: (photos.find((photo) => photo.featured) ?? photos[0] ?? null);
		return { kind, trail: mapped, photos, cover };
	}
	const entry = draft as JournalDraft;
	const mapped = mapJournalDoc({
		...fromRecord(kind, draft),
		_id: id,
		date: entry.date ? new Date(entry.date) : null,
		status: "DRAFT",
	});
	const related = entry.relatedTrailId
		? await TrailModel.findById(entry.relatedTrailId).lean()
		: null;
	const trail = related ? mapTrailDoc(related) : null;
	return {
		kind,
		entry: mapped,
		photos,
		cover:
			photos.find((photo) => photo.id === entry.coverImage) ??
			photos.find((photo) => photo.id === entry.relatedPhotoIds[0]) ??
			null,
		trail,
	};
}
