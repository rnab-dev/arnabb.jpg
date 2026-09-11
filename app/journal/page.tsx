import { getPublishedJournalEntries, getJournalEntryCoverPhoto, getTrailById } from "../../lib/data/queries";
import JournalClient from "./JournalClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journal - Arnabb",
  description: "Notes, observations, and stories from the trail.",
};

export default async function JournalIndexPage() {
  const publishedEntries = await getPublishedJournalEntries();
  
  const enriched = await Promise.all(
    publishedEntries.map(async (entry) => {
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
    })
  );

  return <JournalClient entriesData={enriched} />;
}
