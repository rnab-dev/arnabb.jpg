import { isSafeSlug } from "./policy";
export interface Readiness {
	blockers: string[];
	recommendations: string[];
}
export function photoReadiness(value: object): Readiness {
	const photo = value as Record<string, unknown>;
	const blockers: string[] = [];
	const recommendations: string[] = [];
	if (typeof photo.title !== "string" || !photo.title.trim())
		blockers.push("A photograph title is required.");
	if (!isSafeSlug(photo.slug))
		blockers.push("The photograph URL slug is invalid.");
	if (
		typeof photo.src !== "string" ||
		!photo.src ||
		typeof photo.filename !== "string" ||
		!photo.filename
	)
		blockers.push("The source photograph asset is missing.");
	if (
		!Number.isFinite(photo.width) ||
		Number(photo.width) <= 0 ||
		!Number.isFinite(photo.height) ||
		Number(photo.height) <= 0
	)
		blockers.push("Original photograph dimensions are missing or invalid.");
	if (typeof photo.year !== "string" || !photo.year.trim())
		blockers.push(
			"The photograph year is missing; supply verified information.",
		);
	if (typeof photo.alt !== "string" || !photo.alt.trim())
		recommendations.push("Add descriptive alternative text.");
	if (typeof photo.location !== "string" || !photo.location.trim())
		recommendations.push("Location is optional; add it only if verified.");
	if (!Array.isArray(photo.category) || !photo.category.length)
		recommendations.push("No subject category is assigned.");
	return { blockers, recommendations };
}
export function sameContent(a: unknown, b: unknown): boolean {
	const canonical = (value: unknown): unknown =>
		Array.isArray(value)
			? value.map(canonical)
			: value && typeof value === "object"
				? Object.fromEntries(
						Object.entries(value)
							.sort(([a], [b]) => a.localeCompare(b))
							.map(([key, item]) => [key, canonical(item)]),
					)
				: value;
	return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
}
export type PublishingType =
	"photos" | "homepage" | "projects" | "trails" | "journal";
export function isPublishingType(value: unknown): value is PublishingType {
	return (
		typeof value === "string" &&
		["photos", "homepage", "projects", "trails", "journal"].includes(value)
	);
}
export function previewPath(
	type: PublishingType,
	id: string,
	revision: number,
) {
	if (type === "photos")
		return `/admin/photo-preview?id=${encodeURIComponent(id)}`;
	if (type === "homepage")
		return `/admin/homepage-preview?revision=${revision}`;
	if (type === "projects")
		return `/admin/series-preview?id=${encodeURIComponent(id)}&revision=${revision}`;
	return `/admin/editorial-preview?kind=${type}&id=${encodeURIComponent(id)}&revision=${revision}`;
}
