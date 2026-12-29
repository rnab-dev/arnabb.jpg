export interface LibraryOptions {
	search?: string;
	status?: string;
	category?: string;
	orientation?: string;
	location?: string;
	year?: string;
	featured?: string;
	sort?: string;
	page?: number;
}
export const PAGE_SIZE = 30;
export function libraryQuery(options: LibraryOptions = {}) {
	if (!options || typeof options !== "object")
		throw new Error("Invalid library filters");
	const query: Record<string, unknown> = {};
	for (const field of [
		"status",
		"category",
		"orientation",
		"location",
		"year",
	] as const) {
		const value = options[field];
		if (typeof value === "string" && value && value !== "ALL")
			query[field] = value.slice(0, 160);
	}
	if (options.featured === "yes" || options.featured === "no")
		query.featured = options.featured === "yes";
	if (typeof options.search === "string" && options.search.trim()) {
		const escaped = options.search
			.trim()
			.slice(0, 160)
			.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		query.$or = [
			"title",
			"slug",
			"filename",
			"tags",
			"category",
			"location",
			"country",
			"shortCaption",
		].map((field) => ({ [field]: { $regex: escaped, $options: "i" } }));
	}
	const sorts: Record<string, Record<string, 1 | -1>> = {
		newest: { createdAt: -1, _id: -1 },
		updated: { updatedAt: -1, _id: -1 },
		oldest: { createdAt: 1, _id: 1 },
		title: { title: 1, _id: 1 },
		editorial: { sortOrder: 1, _id: 1 },
	};
	const page = Number.isSafeInteger(options.page)
		? Math.max(1, Math.min(100000, options.page))
		: 1;
	return {
		query,
		sort: Object.hasOwn(sorts, options.sort ?? "") ? sorts[options.sort] : sorts.newest,
		skip: (page - 1) * PAGE_SIZE,
	};
}
export function metadataError(data: Record<string, unknown>): string | null {
	for (const field of [
		"title",
		"slug",
		"alt",
		"description",
		"shortCaption",
		"location",
		"country",
		"year",
		"photographerNote",
	]) {
		if (
			data[field] !== undefined && data[field] !== null &&
			(typeof data[field] !== "string" ||
				(data[field] as string).length > 12000)
		)
			return `Invalid ${field}.`;
	}
	for (const field of ["tags", "category"])
		if (
			data[field] !== undefined &&
			(!Array.isArray(data[field]) ||
				(data[field] as unknown[]).length > 100 ||
				!(data[field] as unknown[]).every(
					(value) => typeof value === "string" && value.length <= 160,
				))
		)
			return `Invalid ${field}.`;
	if (data.sortOrder !== undefined && !Number.isFinite(Number(data.sortOrder)))
		return "Editorial order must be a number.";
	if (data.featured !== undefined && typeof data.featured !== "boolean")
		return "Invalid featured state.";
	if (data.title !== undefined && !(data.title as string).trim())
		return "A title is required.";
	return null;
}
export function uploadOrientation(width: number, height: number) {
	return height > width ? "portrait" : "landscape";
}
export function mergeTags(current: string[], add: string[], remove: string[]) {
	return [
		...new Set([...current.filter((tag) => !remove.includes(tag)), ...add]),
	];
}
