import Homepage from "../db/models/Homepage";
import { connectToPublicDatabase } from "../db/mongoose";
import {
	configurationReferences,
	configError,
	dependencyError,
	type HomepageConfig,
} from "./config";
import {
	getPublishedPhotosWithStatus,
	getPublishedProjectsWithStatus,
	getPublishedTrailsWithStatus,
	getPublishedJournalEntriesWithStatus,
} from "../data/queries";
import { publicProject } from "../public-project";
export async function readPublishedHomepage() {
	try {
		await connectToPublicDatabase();
		const record = await Homepage.findById("homepage").lean();
		if (record?.published && configError(record.published))
			return { available: false, config: null };
		return { available: true, config: record?.published ?? null };
	} catch {
		return { available: false, config: null };
	}
}
export async function homepageDependencyError(config: HomepageConfig) {
	const invalid = configError(config);
	if (invalid) return invalid;
	const [photos, series, trails, journal] = await Promise.all([
		getPublishedPhotosWithStatus(),
		getPublishedProjectsWithStatus(),
		getPublishedTrailsWithStatus(),
		getPublishedJournalEntriesWithStatus(),
	]);
	if (
		!photos.available ||
		!series.available ||
		!trails.available ||
		!journal.available
	)
		return "Cannot verify publication dependencies. Retry when the archive is available.";
	const available = {
		photo: new Set(photos.items.map((item) => item.slug)),
		series: new Set(
			series.items
				.filter((item) => publicProject(item, photos.items))
				.map((item) => item.slug),
		),
		trails: new Set(trails.items.map((item) => item.slug)),
		journal: new Set(journal.items.map((item) => item.slug)),
	};
	return dependencyError(config, available);
}
export async function publishedHomepageUses(
	kind: "photo" | "series" | "trails" | "journal",
	slug: string,
) {
	const record = await Homepage.findById("homepage").lean();
	return configurationReferences(record?.published, kind, slug);
}

export async function loadHomepageDraftPreview(revision: string | undefined) {
 const { requireAdmin } = await import("../auth/session");
 const { connectToDatabase } = await import("../db/mongoose");
 await requireAdmin();
 await connectToDatabase();
 const record = await Homepage.findById("homepage").lean();
 if (!record || String(record.revision) !== revision) return { error: "Saved revision changed. Reload the curator and preview again.", config: null };
 const error = await homepageDependencyError(record.draft);
 return { error, config: error ? null : record.draft };
}
