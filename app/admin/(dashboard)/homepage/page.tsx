import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import Homepage from "../../../../lib/db/models/Homepage";
import { DEFAULT_TEXT } from "../../../../lib/homepage/config";
import {
	getPublishedPhotosWithStatus,
	getPublishedProjectsWithStatus,
	getPublishedTrailsWithStatus,
	getPublishedJournalEntriesWithStatus,
} from "../../../../lib/data/queries";
import HomepageCurator from "../../../../components/admin/HomepageCurator";
export default async function HomepageEditorPage() {
	await requireAdmin();
	try {
		await connectToDatabase();
		const [record, photos, series, trails, journal] = await Promise.all([
			Homepage.findById("homepage").lean(),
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
			throw new Error("unavailable");
		const find = (asset: string) =>
			photos.items.find(
				(photo) =>
					photo.id === `photo-${asset.slice(-4)}` ||
					photo.filename?.toLowerCase().startsWith(asset.toLowerCase()),
			);
		const hero = [find("IMG_2740"), find("IMG_3355"), find("IMG_2256")]
			.filter(Boolean)
			.map((photo) => photo.slug);
		hero.push(
			...photos.items
				.filter((photo) => !hero.includes(photo.slug))
				.slice(0, 3 - hero.length)
				.map((photo) => photo.slug),
		);
		const initial = record?.draft ?? {
			version: 1 as const,
			hero,
			opening: hero[0] ?? "",
			featured: [find("IMG_2055"), find("IMG_2494"), find("IMG_3355")]
				.filter(Boolean)
				.map((photo) => photo.slug),
			closing:
				(
					find("IMG_2218") ??
					photos.items.find((photo) => photo.orientation === "landscape")
				)?.slug ?? "",
			series: series.items.slice(0, 3).map((item) => item.slug),
			trails: trails.items.slice(0, 2).map((item) => item.slug),
			journal: journal.items.slice(0, 2).map((item) => item.slug),
			...DEFAULT_TEXT,
		};
		return (
			<HomepageCurator
				initial={JSON.parse(JSON.stringify(initial))}
				initialRevision={record?.revision ?? 0}
				photos={photos.items}
				collections={{
					series: series.items.map((item) => ({
						slug: item.slug,
						title: item.title,
					})),
					trails: trails.items.map((item) => ({
						slug: item.slug,
						title: item.name,
					})),
					journal: journal.items.map((item) => ({
						slug: item.slug,
						title: item.title,
					})),
				}}
			/>
		);
	} catch {
		return (
			<section className="studio-notice">
				<h1>Homepage curator unavailable</h1>
				<p>
					The configuration or publication library could not be loaded. Please
					retry shortly.
				</p>
			</section>
		);
	}
}
