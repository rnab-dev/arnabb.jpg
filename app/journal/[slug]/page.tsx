import { cache } from "react";
import { notFound } from "next/navigation";
import {
  getJournalEntryBySlugWithStatus,
  getJournalEntryCoverPhoto,
  getTrailById,
  getPublishedJournalEntries,
  getPhotosByIds,
  getPublishedPhotosBySources,
} from "../../../lib/data/queries";
import EditorialUnavailable from "../../../components/editorial/EditorialUnavailable";
import JournalEntryClient from "./JournalEntryClient";
import type { Metadata } from "next";

const loadEntry = cache(getJournalEntryBySlugWithStatus);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const { item: entry, available } = await loadEntry(resolvedParams.slug);
  if (!available) return { title: "Journal temporarily unavailable — Trails of Light" };

  if (!entry) {
    return { title: "Not Found" };
  }

  return {
    title: `${entry.title} — Journal — Trails of Light`,
    description: entry.excerpt || "Photographic essays and field reflections.",
  };
}

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;

  const { item: entry, available } = await loadEntry(resolvedParams.slug);
  if (!available) return <EditorialUnavailable label="Journal" backHref="/journal" />;

  if (!entry) {
    notFound();
  }

  const inlineSources = [...(entry.body ?? "").matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]);
  const [coverPhoto, trail, relatedPhotos, inlinePhotos, allPublished] = await Promise.all([
    getJournalEntryCoverPhoto(entry),
    entry.relatedTrailId ? getTrailById(entry.relatedTrailId) : Promise.resolve(null),
    getPhotosByIds(entry.relatedPhotoIds ?? []),
    getPublishedPhotosBySources(inlineSources),
    getPublishedJournalEntries(),
  ]);
  const moreEntries = allPublished.filter((item) => item.id !== entry.id).slice(0, 3);

  return (
    <JournalEntryClient
      entry={entry}
      coverPhoto={coverPhoto}
      trail={trail}
      relatedPhotos={relatedPhotos}
      inlinePhotos={inlinePhotos}
      moreEntries={moreEntries}
    />
  );
}
