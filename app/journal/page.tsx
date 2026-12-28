import { getPublishedJournalEntries, getJournalEntryCoverPhoto, getTrailById } from "../../lib/data/queries";
import JournalClient from "./JournalClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journal — Trails of Light",
  description: "Essays, observations, photographic thoughts, and stories behind the journeys.",
};

export default async function JournalIndexPage() {
  try {
    const publishedEntries = await getPublishedJournalEntries();
    
    const enriched = await Promise.all(
      publishedEntries.map(async (entry) => {
        try {
          const coverPhoto = await getJournalEntryCoverPhoto(entry);
          let trail = null;
          if (entry.relatedTrailId) {
            trail = await getTrailById(entry.relatedTrailId);
          }
          return {
            entry,
            coverPhoto,
            trail,
          };
        } catch {
          return {
            entry,
            coverPhoto: null,
            trail: null,
          };
        }
      })
    );

    return <JournalClient entriesData={enriched} />;
  } catch (error) {
    console.error("Failed to load journal entries:", error);
    return <JournalClient entriesData={[]} />;
  }
}
