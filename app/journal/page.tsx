import {
  getPublishedJournalEntriesWithStatus,
  getJournalEntryCoverPhoto,
  getTrailById,
} from "../../lib/data/queries";
import JournalClient from "./JournalClient";
import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Journal — Trails of Light",
  description: "Photographic essays and field observations.",
};

export default async function JournalIndexPage() {
  await connection();
  const { items, available } = await getPublishedJournalEntriesWithStatus();
  const entriesData = await Promise.all(
    items.map(async (entry) => ({
      entry,
      coverPhoto: await getJournalEntryCoverPhoto(entry),
      trail: entry.relatedTrailId ? await getTrailById(entry.relatedTrailId) : null,
    })),
  );
  return <JournalClient entriesData={entriesData} available={available} />;
}
