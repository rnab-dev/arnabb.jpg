import { isSafeSlug, journalInlineSources } from "../publication/policy";
import { referenceKey } from "../series/composition";
export type Kind = "trails" | "journal";
export interface Placement {
	photoId: string;
	caption: string;
	alt: string;
}
export interface Chapter {
	id: string;
	title: string;
	day: string;
	date: string;
	body: string;
	photos: Placement[];
}
export interface TrailDraft {
	version: 1;
	name: string;
	slug: string;
	location: string;
	country: string;
	date: string;
	journeyStart: string;
	journeyEnd: string;
	coverImage: string;
	shortDescription: string;
	diary: string;
	howToGetThere: string;
	gettingAround: string;
	photographyNotes: string;
	favouriteSpots: string[];
	days: number | null;
	photoIds: string[];
	chapters: Chapter[];
}
export interface JournalDraft {
	version: 1;
	title: string;
	slug: string;
	excerpt: string;
	date: string;
	body: string;
	coverImage: string;
	relatedTrailId: string;
	relatedPhotoIds: string[];
	tags: string[];
}
export type ContentDraft = TrailDraft | JournalDraft;
export function validDate(value: string) {
	if (
		!/^\d{4}-\d{2}-\d{2}(?:T[^\s]+)?$/.test(value) ||
		!Number.isFinite(Date.parse(value))
	)
		return false;
	const day = value.slice(0, 10);
	return new Date(`${day}T00:00:00.000Z`).toISOString().slice(0, 10) === day;
}
const dateString = (value: unknown) =>
	value
		? value instanceof Date
			? value.toISOString()
			: new Date(String(value)).toISOString()
		: "";
export function fromRecord(kind: Kind, value: object): ContentDraft {
	const record = value as Record<string, unknown>;
	const string = (field: string) =>
		typeof record[field] === "string" ? (record[field] as string) : "";
	if (kind === "journal")
		return {
			version: 1,
			title: string("title"),
			slug: string("slug"),
			excerpt: string("excerpt"),
			body: string("body"),
			date: dateString(record.date),
			coverImage: referenceKey(record.coverImage),
			relatedTrailId: referenceKey(record.relatedTrailId),
			relatedPhotoIds: Array.isArray(record.relatedPhotoIds)
				? record.relatedPhotoIds.map(referenceKey)
				: [],
			tags: Array.isArray(record.tags)
				? record.tags.filter((tag) => tag !== "")
				: [],
		};
	return {
		version: 1,
		name: string("name"),
		slug: string("slug"),
		location: string("location"),
		country: string("country"),
		date: dateString(record.date),
		journeyStart: string("journeyStart"),
		journeyEnd: string("journeyEnd"),
		coverImage: referenceKey(record.coverImage),
		shortDescription: string("shortDescription"),
		diary: string("diary"),
		howToGetThere: string("howToGetThere"),
		gettingAround: string("gettingAround"),
		photographyNotes: string("photographyNotes"),
		favouriteSpots: Array.isArray(record.favouriteSpots)
			? record.favouriteSpots.filter((spot) => spot !== "")
			: [],
		days: typeof record.days === "number" ? record.days : null,
		photoIds: Array.isArray(record.photoIds)
			? record.photoIds.map(referenceKey)
			: [],
		chapters: Array.isArray(record.chapters)
			? structuredClone(record.chapters)
			: [],
	};
}
export function inlinePhotoIds(body: string) {
	return journalInlineSources(body)
		.filter((source) => /^photo:[a-f\d]{24}$/i.test(source))
		.map((source) => source.slice(6).toLowerCase());
}
export function contentPhotoKeys(kind: Kind, draft: ContentDraft) {
	if (kind === "trails") {
		const trail = draft as TrailDraft;
		return [
			...new Set(
				[
					trail.coverImage,
					...trail.photoIds,
					...trail.chapters.flatMap((chapter) =>
						chapter.photos.map((photo) => photo.photoId),
					),
				].filter(Boolean),
			),
		];
	}
	const entry = draft as JournalDraft;
	return [
		...new Set(
			[
				entry.coverImage,
				...entry.relatedPhotoIds,
				...inlinePhotoIds(entry.body),
			].filter(Boolean),
		),
	];
}
export function contentError(
	kind: Kind,
	value: unknown,
	publishing = false,
): string | null {
	if (!value || typeof value !== "object") return "Invalid editorial draft.";
	const data = value as Record<string, unknown>;
	if (data.version !== 1) return "Unsupported draft version.";
	const fields =
		kind === "trails"
			? [
					"name",
					"slug",
					"location",
					"country",
					"date",
					"journeyStart",
					"journeyEnd",
					"coverImage",
					"shortDescription",
					"diary",
					"howToGetThere",
					"gettingAround",
					"photographyNotes",
				]
			: [
					"title",
					"slug",
					"excerpt",
					"date",
					"body",
					"coverImage",
					"relatedTrailId",
				];
	for (const field of fields)
		if (
			typeof data[field] !== "string" ||
			(data[field] as string).length > 100000
		)
			return `Invalid ${field}.`;
	if (
		!(data[kind === "trails" ? "name" : "title"] as string).trim() ||
		!isSafeSlug(data.slug)
	)
		return "A name/title and a valid slug are required.";
	for (const field of kind === "trails"
		? ["photoIds", "favouriteSpots"]
		: ["relatedPhotoIds", "tags"])
		if (
			!Array.isArray(data[field]) ||
			(data[field] as unknown[]).length > 500 ||
			!(data[field] as unknown[]).every(
				(item) => typeof item === "string" && item.length <= 1000,
			)
		)
			return `Invalid ${field}.`;
	for (const field of [
		"date",
		...(kind === "trails" ? ["journeyStart", "journeyEnd"] : []),
	])
		if (data[field] && !validDate(String(data[field])))
			return `Invalid ${field}.`;
	if (kind === "trails") {
		const trail = value as TrailDraft;
		if (
			trail.days !== null &&
			(!Number.isSafeInteger(trail.days) || trail.days < 1)
		)
			return "Journey duration must be a positive whole number or empty.";
		if (
			trail.journeyStart &&
			trail.journeyEnd &&
			Date.parse(trail.journeyStart) > Date.parse(trail.journeyEnd)
		)
			return "Journey end precedes its start.";
		if (!Array.isArray(trail.chapters) || trail.chapters.length > 100)
			return "Use up to 100 journey chapters.";
		const seen = new Set<string>();
		for (const chapter of trail.chapters) {
			if (
				!chapter ||
				typeof chapter.id !== "string" ||
				!chapter.id ||
				chapter.id.length > 100 ||
				seen.has(chapter.id)
			)
				return "Invalid or duplicate chapter identifier.";
			seen.add(chapter.id);
			for (const field of ["title", "day", "date", "body"])
				if (typeof chapter[field] !== "string" || chapter[field].length > 30000)
					return `Invalid chapter ${field}.`;
			if (chapter.day && !/^[1-9]\d{0,3}$/.test(chapter.day))
				return "Chapter day must be a positive whole number or blank.";
			if (
				publishing &&
				!chapter.title.trim() &&
				!chapter.body.trim() &&
				!chapter.photos?.length
			)
				return "Remove or complete empty journey chapters before publishing.";
			if (
				chapter.date &&
				(!/^\d{4}-\d{2}-\d{2}$/.test(chapter.date) || !validDate(chapter.date))
			)
				return "Invalid chapter date.";
			if (!Array.isArray(chapter.photos) || chapter.photos.length > 100)
				return "Invalid chapter photograph sequence.";
			for (const photo of chapter.photos)
				if (
					!photo ||
					typeof photo.photoId !== "string" ||
					!photo.photoId ||
					typeof photo.caption !== "string" ||
					typeof photo.alt !== "string" ||
					photo.caption.length > 3000 ||
					photo.alt.length > 1000
				)
					return "Invalid contextual photograph fields.";
		}
		if (publishing && !contentPhotoKeys(kind, trail).length)
			return "Choose at least one published photograph.";
	} else {
		const entry = value as JournalDraft;
		if (publishing && !entry.body.trim())
			return "Write the article body before publishing.";
		if (entry.body.length > 100000) return "Article is too long.";
		if (
			journalInlineSources(entry.body).some(
				(source) =>
					source.startsWith("photo:") && !/^photo:[a-f\d]{24}$/i.test(source),
			)
		)
			return "Invalid inline photograph reference.";
	}
	const keys = contentPhotoKeys(kind, value as ContentDraft);
 if(keys.length>1000)return "The composition exceeds the safe 1000-photograph reference limit.";
	if (keys.some((key) => !/^[a-f\d]{24}$/i.test(key)))
		return "Use valid photograph IDs.";
	if (
		kind === "journal" &&
		(value as JournalDraft).relatedTrailId &&
		!/^[a-f\d]{24}$/i.test((value as JournalDraft).relatedTrailId)
	)
		return "Invalid related trail.";
	return null;
}
