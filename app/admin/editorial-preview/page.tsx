import {
	getPublishedJournalEntries,
	getPublishedTrails,
} from "../../../lib/data/queries";
import { connection } from "next/server";
import Navigation from "../../../components/navigation/Navigation";
import TrailClient from "../../trails/[slug]/TrailClient";
import JournalClient from "../../journal/[slug]/JournalEntryClient";
import { editorialPreview } from "../../../lib/editorial/preview";
import { journalInlineSources } from "../../../lib/publication/policy";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = {
	robots: "noindex, nofollow",
	title: "Private editorial preview",
};
export default async function Preview({
	searchParams,
}: {
	searchParams: Promise<{ kind?: string; id?: string; revision?: string }>;
}) {
	const params = await searchParams;
	const result = await editorialPreview(
		params.kind as "trails" | "journal",
		params.id ?? "",
		Number(params.revision),
	);
	await connection();
	if (result.error) return <p>Preview unavailable: {result.error}</p>;
	if ("entry" in result) {
		const moreEntries = (await getPublishedJournalEntries())
			.filter((entry) => entry.id !== result.entry.id)
			.slice(0, 3);
		const sources = journalInlineSources(result.entry.body ?? "");
		return (
			<>
				<Navigation preview />
				<JournalClient
					entry={result.entry}
					coverPhoto={result.cover}
					trail={result.trail}
					inlinePhotos={result.photos.filter(
						(photo) =>
							sources.includes(photo.src) ||
							sources.some(
								(source) => source.toLowerCase() === `photo:${photo.id}`,
							),
					)}
					relatedPhotos={result.photos.filter((photo) =>
						result.entry.relatedPhotoIds.includes(photo.id),
					)}
					moreEntries={moreEntries}
				/>
			</>
		);
	}
	if ("trail" in result) {
		const relatedTrails = (await getPublishedTrails())
			.filter(
				(trail) =>
					trail.id !== result.trail.id &&
					trail.country &&
					trail.country.toLocaleLowerCase("en") ===
						result.trail.country?.toLocaleLowerCase("en"),
			)
			.slice(0, 2);
		return (
			<>
				<Navigation preview />
				<TrailClient
					trail={result.trail}
					photos={result.photos}
					coverPhoto={result.cover}
					relatedTrails={relatedTrails}
				/>
			</>
		);
	}
	return null;
}
