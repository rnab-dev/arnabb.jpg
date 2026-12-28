import { notFound } from "next/navigation";
import { 
  getJournalEntryBySlug, 
  getJournalEntryCoverPhoto, 
  getTrailById, 
  getPublishedJournalEntries,
  getPhotosByIds
} from "../../../lib/data/queries";
import JournalEntryClient from "./JournalEntryClient";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const entry = await getJournalEntryBySlug(resolvedParams.slug);
  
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
  
  const entry = await getJournalEntryBySlug(resolvedParams.slug);
  
  if (!entry) {
    notFound();
  }
  
  const coverPhoto = await getJournalEntryCoverPhoto(entry);
  const trail = entry.relatedTrailId ? await getTrailById(entry.relatedTrailId) : null;
  const relatedPhotos = entry.relatedPhotoIds && entry.relatedPhotoIds.length > 0
    ? await getPhotosByIds(entry.relatedPhotoIds)
    : [];
    
  const allPublished = await getPublishedJournalEntries();
  const moreEntries = allPublished.filter((e) => e.id !== entry.id).slice(0, 3);

  return (
    <JournalEntryClient 
      entry={entry}
      coverPhoto={coverPhoto}
      trail={trail}
      relatedPhotos={relatedPhotos}
      moreEntries={moreEntries}
    />
  );
}
