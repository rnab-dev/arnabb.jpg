import { isSafeSlug } from "../publication/policy";
export const BLOCK_TYPES = [
	"asymmetric-duo",
	"asymmetric-reverse",
	"full-width",
	"centered-portrait",
	"image-text",
	"image-text-reverse",
	"supporting-sequence",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
export interface SeriesBlock {
	type: BlockType;
	image?: string;
	dominant?: string;
	supporting?: string;
	images?: string[];
	text?: string;
}
export interface SeriesDraft {
	version: 1;
	title: string;
	slug: string;
	label: string;
	description: string;
	year: string;
	category: string;
	location: string;
	tags: string[];
	theme: "ivory" | "gray" | "black" | "ochre";
	primary: string;
	secondaries: string[];
	storyBlocks: SeriesBlock[];
}
export function referenceKey(value: unknown): string {
	if (typeof value === "string") return value;
	if (value && typeof value === "object") {
		const item = value as {
			_id?: unknown;
			slug?: string;
			toHexString?: () => string;
		};
		return (
			item.toHexString?.() ?? (item._id ? String(item._id) : (item.slug ?? ""))
		);
	}
	return "";
}
export function draftFromRecord(value: object): SeriesDraft {
	const record = value as Record<string, unknown>;
	const blocks = Array.isArray(record.storyBlocks) ? record.storyBlocks : [];
	return {
		version: 1,
		title: String(record.title ?? ""),
		slug: String(record.slug ?? ""),
		label: String(record.label ?? ""),
		description: String(record.description ?? ""),
		year: String(record.year ?? ""),
		category: String(record.category ?? ""),
		location: String(record.location ?? ""),
		tags: Array.isArray(record.tags) ? [...record.tags] : [],
		theme: (record.theme ?? "ivory") as SeriesDraft["theme"],
		primary: referenceKey(record.primary),
		secondaries: Array.isArray(record.secondaries)
			? record.secondaries.map(referenceKey)
			: [],
		storyBlocks: blocks.map((raw) => { const block = raw && typeof raw === "object" ? raw : {type: "unsupported"}; return ({
			type: block.type,
			...(block.image ? { image: referenceKey(block.image) } : {}),
			...(block.dominant ? { dominant: referenceKey(block.dominant) } : {}),
			...(block.supporting
				? { supporting: referenceKey(block.supporting) }
				: {}),
			...(Array.isArray(block.images)
				? { images: block.images.map(referenceKey) }
				: {}),
			...(typeof block.text === "string" ? { text: block.text } : {}),
		}); }),
	};
}
export function seriesError(value: unknown, publishing = false): string | null {
	if (!value || typeof value !== "object") return "Invalid series draft.";
	const draft = value as SeriesDraft;
	if (draft.version !== 1) return "Unsupported draft version.";
	for (const field of [
		"title",
		"slug",
		"label",
		"description",
		"year",
		"category",
		"location",
		"primary",
	] as const)
		if (typeof draft[field] !== "string" || draft[field].length > 12000)
			return `Invalid ${field}.`;
	if (!draft.title.trim() || !isSafeSlug(draft.slug))
		return "A title and valid URL slug are required.";
	if (!["ivory", "gray", "black", "ochre"].includes(draft.theme))
		return "Invalid theme.";
	if (
		!Array.isArray(draft.tags) ||
		draft.tags.length > 100 ||
		draft.tags.some((tag) => typeof tag !== "string" || tag.length > 160)
	)
		return "Invalid tags.";
	if (
		!Array.isArray(draft.secondaries) ||
		draft.secondaries.length > 2 ||
		draft.secondaries.some((ref) => typeof ref !== "string" || !ref)
	)
		return "Choose up to two supporting photographs.";
	if (!Array.isArray(draft.storyBlocks) || draft.storyBlocks.length > 100)
		return "Choose up to 100 story blocks.";
	for (const block of draft.storyBlocks) {
		if (!block || !BLOCK_TYPES.includes(block.type))
			return "Unsupported story-block layout.";
    const allowed = block.type.startsWith("asymmetric") ? ["type", "dominant", "supporting"] : block.type === "supporting-sequence" ? ["type", "images"] : block.type.startsWith("image-text") ? ["type", "image", "text"] : ["type", "image"];
    if (Object.keys(block).some(key => !allowed.includes(key))) return "Unexpected fields in a story block.";
		const keys = block.type.startsWith("asymmetric")
			? ["dominant", "supporting"]
			: block.type === "supporting-sequence"
				? []
				: ["image"];
		for (const key of keys) {
			const ref = block[key];
			if (typeof ref !== "string" || (publishing && !ref))
				return `Choose the ${key} photograph in ${block.type}.`;
		}
		if (
			block.type === "supporting-sequence" &&
			(!Array.isArray(block.images) ||
				block.images.length > 2 ||
				(publishing && !block.images.length) ||
				block.images.some((ref) => typeof ref !== "string" || !ref))
		)
			return "Supporting sequence must contain one or two photographs, matching the public layout.";
		if (
			block.type.startsWith("image-text") &&
			(typeof block.text !== "string" || block.text.length > 12000)
		)
			return "Invalid editorial text.";
	}
  if (seriesPhotoKeys(draft).some(key => key.length > 120 || !isSafeSlug(key))) return "Invalid photograph reference.";
	if (
		publishing &&
		(!draft.primary ||
			![
				draft.year,
				draft.category,
				draft.location,
				draft.description,
				draft.label,
			].every((value) => value.trim()))
	)
		return "Complete the primary photograph and series metadata before publishing.";
	return null;
}
export function seriesPhotoKeys(draft: SeriesDraft) {
	return [
		...new Set(
			[
				draft.primary,
				...draft.secondaries,
				...draft.storyBlocks.flatMap((block) => [
					block.image,
					block.dominant,
					block.supporting,
					...(block.images ?? []),
				]),
			].filter((key): key is string => Boolean(key)),
		),
	];
}
export function moveItem<T>(items: T[], from: number, to: number) {
	if (
		!Number.isInteger(from) ||
		!Number.isInteger(to) ||
		from < 0 ||
		to < 0 ||
		from >= items.length ||
		to >= items.length
	)
		return items;
	const next = [...items];
	const [item] = next.splice(from, 1);
	next.splice(to, 0, item);
	return next;
}
export function revisionFilter(id: string, revision: number) {
	return revision === 0
		? { _id: id, $or: [{ revision: 0 }, { revision: { $exists: false } }] }
		: { _id: id, revision };
}
