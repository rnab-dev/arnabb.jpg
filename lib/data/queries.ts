import { connectToPublicDatabase as connectToDatabase, PublicDatabaseUnavailableError } from "../db/mongoose";
import PhotoModel from "../db/models/Photo";
import TrailModel from "../db/models/Trail";
import JournalEntryModel from "../db/models/JournalEntry";
import ProjectModel from "../db/models/Project";
import { Trail, Photo, JournalEntry, Project } from "../../types";
import { trails } from "./trails";
import { allPhotos as staticPhotos } from "./photos";
import { journalEntries } from "./journal";
import { projects as staticProjects } from "./projects";
import mongoose from "mongoose";

function logPublicFailure(message: string, error: unknown) {
  if (!(error instanceof PublicDatabaseUnavailableError)) console.error(message, error);
}

/**
 * Maps a Mongoose Project document to the frontend Project type.
 */
function mapProjectDoc(doc: any): Project {
  const primary = doc.primary
    ? mapPhotoDoc(doc.primary)
    : staticPhotos[0];

  const secondaries = Array.isArray(doc.secondaries) && doc.secondaries.length >= 2
    ? [mapPhotoDoc(doc.secondaries[0]), mapPhotoDoc(doc.secondaries[1])] as [Photo, Photo]
    : [primary, primary] as [Photo, Photo];

  return {
    id: doc._id.toString() as any,
    slug: doc.slug,
    label: doc.label || "FEATURED WORK",
    title: doc.title,
    year: doc.year || "",
    category: doc.category || "",
    location: doc.location || "",
    description: doc.description || "",
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    theme: doc.theme === "ochre" ? "yellow" : (doc.theme || "ivory"),
    primary,
    secondaries,
    storyBlocks: Array.isArray(doc.storyBlocks) ? doc.storyBlocks : [],
  };
}

/**
 * Maps a Mongoose Journal document to the frontend JournalEntry type.
 */
function mapJournalDoc(doc: any): JournalEntry {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt || null,
    body: doc.body || null,
    date: doc.date
      ? new Date(doc.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : null,
    coverImage: doc.coverImage
      ? doc.coverImage._id
        ? doc.coverImage._id.toString()
        : doc.coverImage.toString()
      : null,
    relatedTrailId: doc.relatedTrailId
      ? doc.relatedTrailId._id
        ? doc.relatedTrailId._id.toString()
        : doc.relatedTrailId.toString()
      : null,
    relatedPhotoIds: Array.isArray(doc.relatedPhotoIds)
      ? doc.relatedPhotoIds.map((p: any) => (p._id ? p._id.toString() : p.toString()))
      : [],
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    published: doc.status === "PUBLISHED",
  };
}

/**
 * Maps a Mongoose Trail document to the frontend Trail type.
 */
function mapTrailDoc(doc: any): Trail {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    location: doc.location || null,
    country: doc.country || null,
    date: doc.date
      ? new Date(doc.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })
      : null,
    shortDescription: doc.shortDescription || null,
    diary: doc.diary || null,
    howToGetThere: doc.howToGetThere || null,
    gettingAround: doc.gettingAround || null,
    photographyNotes: doc.photographyNotes || null,
    favouriteSpots: Array.isArray(doc.favouriteSpots) ? doc.favouriteSpots : [],
    days: doc.days || null,
    photoIds: Array.isArray(doc.photoIds)
      ? doc.photoIds.map((p: any) => (p._id ? p._id.toString() : p.toString()))
      : [],
    published: doc.status === "PUBLISHED",
  };
}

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
  try {
    await connectToDatabase();
    const docs = await TrailModel.find().sort({ date: -1, createdAt: -1 }).lean();
    if (docs.length > 0) {
      return docs.map(mapTrailDoc);
    }
  } catch (err) {
    logPublicFailure("Failed to query trails from DB, using fallback:", err);
  }
  return trails;
}

export async function getPublishedTrails(): Promise<Trail[]> {
  try {
    await connectToDatabase();
    const docs = await TrailModel.find({ status: "PUBLISHED" }).sort({ date: -1, createdAt: -1 }).lean();
    if (docs.length > 0) {
      return docs.map(mapTrailDoc);
    }
  } catch (err) {
    logPublicFailure("Failed to query published trails from DB, using fallback:", err);
  }
  return trails.filter(t => t.published);
}

export async function getTrailBySlug(slug: string): Promise<Trail | null> {
  try {
    await connectToDatabase();
    const doc = await TrailModel.findOne({ slug, status: "PUBLISHED" }).lean();
    if (doc) {
      return mapTrailDoc(doc);
    }
  } catch (err) {
    logPublicFailure("Failed to query trail by slug from DB, using fallback:", err);
  }
  const trail = trails.find(t => t.slug === slug);
  return trail || null;
}

export async function getTrailById(id: string): Promise<Trail | null> {
  try {
    await connectToDatabase();
    if (mongoose.Types.ObjectId.isValid(id)) {
      const doc = await TrailModel.findById(id).lean();
      if (doc) {
        return mapTrailDoc(doc);
      }
    }
  } catch (err) {
    logPublicFailure("Failed to query trail by ID from DB, using fallback:", err);
  }
  const trail = trails.find(t => t.id === id);
  return trail || null;
}

export async function getTrailPhotos(trailId: string): Promise<Photo[]> {
  try {
    await connectToDatabase();

    // If trailId is an ObjectId, lookup the trail document's ordered photoIds first
    if (mongoose.Types.ObjectId.isValid(trailId)) {
      const trail = await TrailModel.findById(trailId).lean();
      if (trail && Array.isArray(trail.photoIds) && trail.photoIds.length > 0) {
        const docs = await PhotoModel.find({
          _id: { $in: trail.photoIds },
          status: "PUBLISHED",
        }).lean();

        if (docs.length > 0) {
          const mapped = docs.map(mapPhotoDoc);
          // Strictly preserve sequence order from trail.photoIds
          const ordered = trail.photoIds
            .map((pid: any) => {
              const hex = pid.toString();
              const matchedDoc = docs.find((d: any) => d._id.toString() === hex);
              if (matchedDoc) {
                return mapped.find(m => m.slug === matchedDoc.slug);
              }
              return mapped.find(m => m.id === hex);
            })
            .filter((p): p is Photo => p !== undefined);

          if (ordered.length > 0) return ordered;
        }
      }
    }

    // Fallback: search by Photo.trailId attribute
    const docs = await PhotoModel.find({ trailId, status: "PUBLISHED" }).sort({ sortOrder: 1 }).lean();
    if (docs.length > 0) {
      return docs.map(mapPhotoDoc);
    }
  } catch (err) {
    logPublicFailure("Failed to query trail photos from DB, using fallback:", err);
  }

  // Fallback: lookup in static trails and static photos
  const staticTrail = trails.find(t => t.id === trailId || t.slug === trailId);
  if (staticTrail && Array.isArray(staticTrail.photoIds) && staticTrail.photoIds.length > 0) {
    const fallbackResults: Photo[] = [];
    for (const pid of staticTrail.photoIds) {
      const match = staticPhotos.find(p => p.id === pid || p.slug === pid);
      if (match && !fallbackResults.some(r => r.id === match.id)) {
        fallbackResults.push(match);
      }
    }
    if (fallbackResults.length > 0) return fallbackResults;
  }

  return staticPhotos.filter(p => p.trailId === trailId);
}

export async function getTrailCoverPhoto(trailId: string): Promise<Photo | null> {
  try {
    const photos = await getTrailPhotos(trailId);
    if (photos.length === 0) return null;
    const featured = photos.find(p => p.featured);
    return featured || photos[0];
  } catch (err) {
    logPublicFailure("Failed to query trail cover photo:", err);
    return null;
  }
}

/* --- JOURNAL --- */

export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  try {
    await connectToDatabase();
    const docs = await JournalEntryModel.find({ status: "PUBLISHED" })
      .populate("coverImage")
      .sort({ date: -1, createdAt: -1 })
      .lean();
    if (docs.length > 0) {
      return docs.map(mapJournalDoc);
    }
  } catch (err) {
    logPublicFailure("Failed to query published journal entries from DB, using fallback:", err);
  }
  return journalEntries.filter((j) => j.published);
}

export async function getJournalEntryBySlug(slug: string): Promise<JournalEntry | null> {
  try {
    await connectToDatabase();
    const doc = await JournalEntryModel.findOne({ slug, status: "PUBLISHED" })
      .populate("coverImage")
      .lean();
    if (doc) {
      return mapJournalDoc(doc);
    }
  } catch (err) {
    logPublicFailure("Failed to query journal entry by slug from DB, using fallback:", err);
  }
  const entry = journalEntries.find((j) => j.slug === slug);
  return entry || null;
}

export async function getJournalEntryCoverPhoto(entry: JournalEntry): Promise<Photo | null> {
  if (entry.coverImage) {
    try {
      await connectToDatabase();
      if (mongoose.Types.ObjectId.isValid(entry.coverImage)) {
        const doc = await PhotoModel.findById(entry.coverImage).lean();
        if (doc) return mapPhotoDoc(doc);
      }
    } catch (err) {
      logPublicFailure("Failed to query cover photo from DB:", err);
    }
    const photos = await getPhotosByIds([entry.coverImage]);
    if (photos.length > 0) return photos[0];
    const staticMatch = staticPhotos.find(p => p.id === entry.coverImage || p.slug === entry.coverImage);
    if (staticMatch) return staticMatch;
  }

  if (entry.relatedPhotoIds && entry.relatedPhotoIds.length > 0) {
    const photos = await getPhotosByIds([entry.relatedPhotoIds[0]]);
    if (photos.length > 0) return photos[0];
  }

  return null;
}

/* --- PHOTOS --- */

export async function getAllPublishedPhotos(): Promise<Photo[]> {
  try {
    await connectToDatabase();
    const docs = await PhotoModel.find({ status: "PUBLISHED" }).sort({ sortOrder: 1, slug: 1 }).lean();
    return docs.map(mapPhotoDoc);
  } catch (err) {
    logPublicFailure("Failed to query all published photos from DB, using fallback:", err);
  }
  return staticPhotos.filter(p => p.published);
}

export async function getPhotosByIds(ids: string[]): Promise<Photo[]> {
  if (!ids || ids.length === 0) return [];

  try {
    await connectToDatabase();

    // 1. Collect valid ObjectIds and potential slugs
    const validObjectIds = ids.filter(id => mongoose.Types.ObjectId.isValid(id));
    const staticSlugs = ids
      .map(id => staticPhotos.find(p => p.id === id || p.slug === id)?.slug)
      .filter((s): s is string => Boolean(s));

    const orClauses: any[] = [];
    if (validObjectIds.length > 0) {
      orClauses.push({ _id: { $in: validObjectIds } });
    }
    if (staticSlugs.length > 0) {
      orClauses.push({ slug: { $in: staticSlugs } });
    }
    // Also directly match any passed slug strings
    orClauses.push({ slug: { $in: ids } });

    const docs = await PhotoModel.find({
      $or: orClauses,
      status: "PUBLISHED"
    }).lean();

    if (docs.length > 0) {
      const mapped = docs.map(mapPhotoDoc);
      const results: Photo[] = [];

      for (const id of ids) {
        // Try match by Mongo _id string, mapped photo id, or slug
        const matchedDoc = docs.find((d: any) => d._id.toString() === id || d.slug === id);
        let photoMatch: Photo | undefined;
        if (matchedDoc) {
          photoMatch = mapped.find(m => m.slug === matchedDoc.slug);
        }
        if (!photoMatch) {
          photoMatch = mapped.find(m => m.id === id || m.slug === id);
        }
        if (photoMatch && !results.some(r => r.id === photoMatch!.id)) {
          results.push(photoMatch);
        }
      }

      if (results.length > 0) {
        return results;
      }
    }
  } catch (err) {
    logPublicFailure("Failed to query photos by ids from DB, using fallback:", err);
  }

  // Fallback to static photos by id or slug
  const fallbackResults: Photo[] = [];
  for (const id of ids) {
    const match = staticPhotos.find(p => p.id === id || p.slug === id);
    if (match && !fallbackResults.some(r => r.id === match.id)) {
      fallbackResults.push(match);
    }
  }
  return fallbackResults;
}

export async function getPhotoBySlug(slug: string): Promise<Photo | null> {
  try {
    await connectToDatabase();
    const doc = await PhotoModel.findOne({ slug, status: "PUBLISHED" }).lean();
    return doc ? mapPhotoDoc(doc) : null;
  } catch (err) {
    logPublicFailure("Failed to query photo by slug from DB, using fallback:", err);
  }
  const match = staticPhotos.find(p => p.slug === slug && p.published);
  return match || null;
}

export async function getAdjacentPhotos(slug: string): Promise<{ previous: Photo | null, next: Photo | null }> {
  // Preserve identical traversal semantics
  const sortedPhotos = await getAllPublishedPhotos();
  
  const currentIndex = sortedPhotos.findIndex(p => p.slug === slug);
  
  if (currentIndex === -1 || sortedPhotos.length < 2) {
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


/* --- PROJECTS --- */

export async function getPublishedProjects(): Promise<Project[]> {
  try {
    await connectToDatabase();
    const docs = await ProjectModel.find({ status: "PUBLISHED" })
      .populate("primary")
      .populate("secondaries")
      .sort({ createdAt: -1 })
      .lean();

    if (docs.length > 0) {
      return docs.map(mapProjectDoc);
    }
  } catch (err) {
    logPublicFailure("Failed to query published projects from DB, using fallback:", err);
  }
  return staticProjects;
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  try {
    await connectToDatabase();
    const doc = await ProjectModel.findOne({ slug, status: "PUBLISHED" })
      .populate("primary")
      .populate("secondaries")
      .lean();

    if (doc) {
      return mapProjectDoc(doc);
    }
  } catch (err) {
    logPublicFailure("Failed to query project by slug from DB, using fallback:", err);
  }
  const staticMatch = staticProjects.find((p) => p.slug === slug);
  return staticMatch || null;
}
