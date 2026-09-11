import { connectToDatabase } from "../db/mongoose";
import PhotoModel from "../db/models/Photo";
import { Trail, Photo, JournalEntry } from "../../types";
import { trails } from "./trails";
import { allPhotos as staticPhotos } from "./photos";
import { journalEntries } from "./journal";

/**
 * Maps a Mongoose Photo document to the frontend Photo type.
 * Ensures backward compatibility by preserving the original string `id`.
 */
function mapPhotoDoc(doc: any): Photo {
  // Preserve perfect identity matching by looking up the id from the static artifact.
  const staticMatch = staticPhotos.find(p => p.slug === doc.slug);
  const id = staticMatch ? staticMatch.id : `photo-${doc.slug.split('-').pop()}`;

  return {
    id,
    slug: doc.slug,
    filename: doc.filename,
    src: doc.src,
    width: doc.width,
    height: doc.height,
    alt: doc.alt,
    orientation: doc.orientation,
    title: doc.title,
    description: doc.description || null,
    shortCaption: doc.shortCaption || null,
    category: doc.category,
    tags: doc.tags,
    location: doc.location || null,
    country: doc.country || null,
    year: doc.year,
    featured: doc.featured,
    published: doc.status === "PUBLISHED",
    photographerNote: doc.photographerNote || null,
    projectId: doc.projectId ? doc.projectId.toString() : null,
    trailId: doc.trailId ? doc.trailId.toString() : null,
    sortOrder: doc.sortOrder
  };
}

/* --- TRAILS --- */

export async function getAllTrails(): Promise<Trail[]> {
  return Promise.resolve(trails);
}

export async function getPublishedTrails(): Promise<Trail[]> {
  return Promise.resolve(trails.filter(t => t.published));
}

export async function getTrailBySlug(slug: string): Promise<Trail | null> {
  const trail = trails.find(t => t.slug === slug);
  return Promise.resolve(trail || null);
}

export async function getTrailById(id: string): Promise<Trail | null> {
  const trail = trails.find(t => t.id === id);
  return Promise.resolve(trail || null);
}

export async function getTrailPhotos(trailId: string): Promise<Photo[]> {
  await connectToDatabase();
  const docs = await PhotoModel.find({ trailId, status: "PUBLISHED" }).sort({ sortOrder: 1 }).lean();
  return docs.map(mapPhotoDoc);
}

export async function getTrailCoverPhoto(trailId: string): Promise<Photo | null> {
  const photos = await getTrailPhotos(trailId);
  if (photos.length === 0) return null;
  const featured = photos.find(p => p.featured);
  return featured || photos[0];
}

/* --- JOURNAL --- */

export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  return Promise.resolve(journalEntries.filter(j => j.published));
}

export async function getJournalEntryBySlug(slug: string): Promise<JournalEntry | null> {
  const entry = journalEntries.find(j => j.slug === slug);
  return Promise.resolve(entry || null);
}

export async function getJournalEntryCoverPhoto(entry: JournalEntry): Promise<Photo | null> {
  if (entry.coverImage) {
    const photos = await getPhotosByIds([entry.coverImage]);
    if (photos.length > 0) return photos[0];
  }
  
  if (entry.relatedPhotoIds && entry.relatedPhotoIds.length > 0) {
    const photos = await getPhotosByIds([entry.relatedPhotoIds[0]]);
    if (photos.length > 0) return photos[0];
  }
  
  return null;
}

/* --- PHOTOS --- */

export async function getAllPublishedPhotos(): Promise<Photo[]> {
  await connectToDatabase();
  const docs = await PhotoModel.find({ status: "PUBLISHED" }).sort({ sortOrder: 1 }).lean();
  return docs.map(mapPhotoDoc);
}

export async function getPhotosByIds(ids: string[]): Promise<Photo[]> {
  await connectToDatabase();
  // Find slugs for the requested IDs from static reference
  const slugs = ids
    .map(id => staticPhotos.find(p => p.id === id)?.slug)
    .filter(Boolean);
  
  if (slugs.length === 0) return [];
  
  const docs = await PhotoModel.find({ slug: { $in: slugs }, status: "PUBLISHED" }).lean();
  
  const mapped = docs.map(mapPhotoDoc);
  // Preserve original requested order
  return ids
    .map(id => mapped.find(p => p.id === id))
    .filter((p): p is Photo => p !== undefined);
}

export async function getPhotoBySlug(slug: string): Promise<Photo | null> {
  await connectToDatabase();
  const doc = await PhotoModel.findOne({ slug, status: "PUBLISHED" }).lean();
  return doc ? mapPhotoDoc(doc) : null;
}

export async function getAdjacentPhotos(slug: string): Promise<{ previous: Photo | null, next: Photo | null }> {
  // Preserve identical traversal semantics
  const sortedPhotos = await getAllPublishedPhotos();
  
  const currentIndex = sortedPhotos.findIndex(p => p.slug === slug);
  
  if (currentIndex === -1 || sortedPhotos.length === 0) {
    return { previous: null, next: null };
  }

  // Wrap around logic
  const prevIndex = currentIndex === 0 ? sortedPhotos.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex === sortedPhotos.length - 1 ? 0 : currentIndex + 1;

  return {
    previous: sortedPhotos[prevIndex] || null,
    next: sortedPhotos[nextIndex] || null,
  };
}

export async function getRelatedPhotos(slug: string): Promise<Photo[]> {
  const photo = await getPhotoBySlug(slug);
  if (!photo) return [];

  const allPublished = await getAllPublishedPhotos();

  const related = allPublished.filter(p => {
    // Exclude self
    if (p.slug === slug) return false;
    
    // 1. Same project
    if (photo.projectId && p.projectId === photo.projectId) return true;
    
    // 2. Same trail
    if (photo.trailId && p.trailId === photo.trailId) return true;
    
    // 3. Shared categories/tags
    const sharedCategories = p.category.some(c => photo.category.includes(c));
    if (sharedCategories) return true;
    
    const sharedTags = p.tags.some(t => photo.tags.includes(t));
    if (sharedTags) return true;
    
    return false;
  });

  // 4. Deterministic tie-breaker: sortOrder
  related.sort((a, b) => a.sortOrder - b.sortOrder);

  // Return at most 3
  return related.slice(0, 3);
}
