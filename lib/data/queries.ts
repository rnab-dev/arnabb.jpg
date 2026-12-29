import { connectToPublicDatabase as connectToDatabase, PublicDatabaseUnavailableError } from "../db/mongoose";
import PhotoModel from "../db/models/Photo";
import TrailModel from "../db/models/Trail";
import JournalEntryModel from "../db/models/JournalEntry";
import ProjectModel from "../db/models/Project";
import { Trail, Photo, JournalEntry, Project } from "../../types";
import { allPhotos as staticPhotos } from "./photos";
import { projects as staticProjects } from "./projects";
import mongoose from "mongoose";
import { readPublicData, visibleProjects, visibleProjectBySlug } from "../publication/policy";

function logPublicFailure(message: string, error: unknown) {
  if (!(error instanceof PublicDatabaseUnavailableError)) console.error(message, error);
}

/**
 * Maps a Mongoose Project document to the frontend Project type.
 */
function mapProjectDoc(doc: any): Project {
  const primary = doc.primary ? mapPhotoDoc(doc.primary) : null;
  if (!primary) throw new Error(`Project ${doc.slug} has no primary photograph`);

  const secondaries: [Photo, Photo] = [
    doc.secondaries?.[0] ? mapPhotoDoc(doc.secondaries[0]) : primary,
    doc.secondaries?.[1] ? mapPhotoDoc(doc.secondaries[1]) : primary,
  ];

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
export function mapJournalDoc(doc: any): JournalEntry {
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
export function mapTrailDoc(doc: any): Trail {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    coverImage: doc.coverImage ? String(doc.coverImage) : null,
    journeyStart: doc.journeyStart || null,
    journeyEnd: doc.journeyEnd || null,
    chapters: Array.isArray(doc.chapters) ? doc.chapters : [],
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
  const id = staticMatch ? staticMatch.id : doc._id.toString();

  return {
    id,
    slug: doc.slug,
    databaseId: doc._id.toString(),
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
    const docs = await TrailModel.find({ status: "PUBLISHED" }).sort({ date: -1, createdAt: -1 }).lean();
    return docs.map(mapTrailDoc);
  } catch (err) {
    logPublicFailure("Failed to query trails from DB:", err);
  }
  return [];
}

export async function getPublishedTrails(): Promise<Trail[]> {
  return (await getPublishedTrailsWithStatus()).items;
}

export async function getPublishedTrailsWithStatus(): Promise<{ items: Trail[]; available: boolean }> {
  try {
    await connectToDatabase();
    const docs = await TrailModel.find({ status: "PUBLISHED" }).sort({ date: -1, createdAt: -1 }).lean();
    return { items: docs.map(mapTrailDoc), available: true };
  } catch (err) {
    logPublicFailure("Failed to query published trails from DB:", err);
    return { items: [], available: false };
  }
}

export async function getTrailBySlug(slug: string): Promise<Trail | null> {
  return (await getTrailBySlugWithStatus(slug)).item;
}

export async function getTrailBySlugWithStatus(slug: string): Promise<{ item: Trail | null; available: boolean }> {
  try {
    await connectToDatabase();
    const doc = await TrailModel.findOne({ slug, status: "PUBLISHED" }).lean();
    return { item: doc ? mapTrailDoc(doc) : null, available: true };
  } catch (err) {
    logPublicFailure("Failed to query trail by slug from DB:", err);
    return { item: null, available: false };
  }
}

export async function getTrailById(id: string): Promise<Trail | null> {
  try {
    await connectToDatabase();
    if (mongoose.Types.ObjectId.isValid(id)) {
      const doc = await TrailModel.findOne({ _id: id, status: "PUBLISHED" }).lean();
      return doc ? mapTrailDoc(doc) : null;
    }
  } catch (err) {
    logPublicFailure("Failed to query trail by ID from DB:", err);
  }
  return null;
}

export async function getTrailPhotos(trailId: string): Promise<Photo[]> {
  if (!mongoose.Types.ObjectId.isValid(trailId)) return [];
  try {
    await connectToDatabase();
    const trail = await TrailModel.findOne({ _id: trailId, status: "PUBLISHED" }).lean();
    if (!trail) return [];
    const chapterIds = (trail.chapters ?? []).flatMap(chapter => chapter.photos?.map(photo => photo.photoId) ?? []);
    const flatIds = (trail.photoIds ?? []).map(String);
    const additionalIds = [...(trail.coverImage ? [String(trail.coverImage)] : []), ...chapterIds].filter(id => !flatIds.includes(id));
    const orderedIds = [...flatIds, ...new Set(additionalIds)].filter(id => mongoose.isValidObjectId(id));
    if (orderedIds.length > 0) {
      const docs = await PhotoModel.find({ _id: { $in: orderedIds }, status: "PUBLISHED" }).lean();
      const byId = new Map(docs.map(doc => [doc._id.toString(), mapPhotoDoc(doc)]));
      return orderedIds.flatMap(id => { const photo = byId.get(id); return photo ? [photo] : []; });
    }
    const docs = await PhotoModel.find({ trailId, status: "PUBLISHED" }).sort({ sortOrder: 1 }).lean();
    return docs.map(mapPhotoDoc);
  } catch (err) {
    logPublicFailure("Failed to query trail photos from DB:", err);
    return [];
  }
}

export async function getTrailCoverPhoto(trailId: string): Promise<Photo | null> {
  try {
    const photos = await getTrailPhotos(trailId);
    if (photos.length === 0) return null;
    await connectToDatabase();
    const trail = await TrailModel.findOne({ _id: trailId, status: "PUBLISHED" }).select("coverImage").lean();
    if (trail?.coverImage) return photos.find(photo => photo.databaseId === String(trail.coverImage)) ?? null;
    const featured = photos.find(p => p.featured);
    return featured || photos[0];
  } catch (err) {
    logPublicFailure("Failed to query trail cover photo:", err);
    return null;
  }
}

/* --- JOURNAL --- */

export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  return (await getPublishedJournalEntriesWithStatus()).items;
}

export async function getPublishedJournalEntriesWithStatus(): Promise<{ items: JournalEntry[]; available: boolean }> {
  try {
    await connectToDatabase();
    const docs = await JournalEntryModel.find({ status: "PUBLISHED" })
      .sort({ date: -1, createdAt: -1 })
      .lean();
    return { items: docs.map(mapJournalDoc), available: true };
  } catch (err) {
    logPublicFailure("Failed to query published journal entries from DB:", err);
    return { items: [], available: false };
  }
}

export async function getJournalEntryBySlug(slug: string): Promise<JournalEntry | null> {
  return (await getJournalEntryBySlugWithStatus(slug)).item;
}

export async function getJournalEntryBySlugWithStatus(slug: string): Promise<{ item: JournalEntry | null; available: boolean }> {
  try {
    await connectToDatabase();
    const doc = await JournalEntryModel.findOne({ slug, status: "PUBLISHED" })
      .lean();
    return { item: doc ? mapJournalDoc(doc) : null, available: true };
  } catch (err) {
    logPublicFailure("Failed to query journal entry by slug from DB:", err);
    return { item: null, available: false };
  }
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
  return (await getPublishedPhotosWithStatus()).items;
}

export async function getPublishedPhotosWithStatus(): Promise<{ items: Photo[]; available: boolean }> {
  const result = await readPublicData(async () => {
    await connectToDatabase();
    const docs = await PhotoModel.find({ status: "PUBLISHED" }).sort({ sortOrder: 1, slug: 1 }).lean();
    return docs.map(mapPhotoDoc);
  }, (err) => logPublicFailure("Failed to query all published photos from DB:", err));
  return { items: result.items ?? [], available: result.available };
}

export async function getPhotosByIds(ids: string[]): Promise<Photo[]> {
  if (ids.length === 0) return [];
  try {
    await connectToDatabase();
    const validObjectIds = ids.filter(id => mongoose.Types.ObjectId.isValid(id));
    const staticSlugs = ids
      .map(id => staticPhotos.find(p => p.id === id || p.slug === id)?.slug)
      .filter((s): s is string => Boolean(s));
    const docs = await PhotoModel.find({
      $or: [{ _id: { $in: validObjectIds } }, { slug: { $in: [...ids, ...staticSlugs] } }],
      status: "PUBLISHED"
    }).lean();
    const mapped = docs.map(doc => ({ key: doc._id.toString(), photo: mapPhotoDoc(doc) }));
    const ordered = ids.flatMap(id => {
      const slug = staticPhotos.find(photo => photo.id === id)?.slug;
      const match = mapped.find(({ key, photo }) => key === id || photo.id === id || photo.slug === id || photo.slug === slug);
      return match ? [match.photo] : [];
    });
    return ordered.filter((photo, index) => ordered.findIndex(item => item.slug === photo.slug) === index);
  } catch (err) {
    logPublicFailure("Failed to query photos by ids from DB:", err);
    return [];
  }
}

export async function getPublishedPhotosBySources(sources: string[]): Promise<Photo[]> {
  if (sources.length === 0) return [];
  try {
    await connectToDatabase();
    const ids = sources.filter(source => /^photo:[a-f\d]{24}$/i.test(source)).map(source => source.slice(6));
    const docs = await PhotoModel.find({ $or: [{ src: { $in: sources } }, { _id: { $in: ids } }], status: "PUBLISHED" }).lean();
    return docs.map(mapPhotoDoc);
  } catch (err) {
    logPublicFailure("Failed to query inline journal photos:", err);
    return [];
  }
}

export async function getPhotoBySlug(slug: string): Promise<Photo | null> {
  try {
    await connectToDatabase();
    const doc = await PhotoModel.findOne({ slug, status: "PUBLISHED" }).lean();
    return doc ? mapPhotoDoc(doc) : null;
  } catch (err) {
    logPublicFailure("Failed to query photo by slug from DB:", err);
  }
  return null;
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
  return (await getPublishedProjectsWithStatus()).items;
}

export async function getPublishedProjectsWithStatus(): Promise<{ items: Project[]; available: boolean }> {
  const result = await readPublicData(async () => {
    await connectToDatabase();
    const docs = await ProjectModel.find({ $or: [
      { status: "PUBLISHED" },
      { slug: { $in: staticProjects.map((project) => project.slug) } },
    ] })
      .populate("primary")
      .populate("secondaries")
      .sort({ createdAt: -1 })
      .lean();
    const selected = visibleProjects(docs, staticProjects);
    return selected.map((project) => "_id" in project ? mapProjectDoc(project) : project);
  }, (err) => logPublicFailure("Failed to query published projects from DB:", err));
  return { items: result.items ?? [], available: result.available };
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  return (await getPublishedProjectBySlugWithStatus(slug)).item;
}

export async function getPublishedProjectById(id: string): Promise<Project | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  try {
    await connectToDatabase();
    const doc = await ProjectModel.findOne({ _id: id, status: "PUBLISHED" })
      .populate("primary")
      .populate("secondaries")
      .lean();
    return doc ? mapProjectDoc(doc) : null;
  } catch (err) {
    logPublicFailure("Failed to query project by ID from DB:", err);
    return null;
  }
}

export async function getPublishedProjectBySlugWithStatus(slug: string): Promise<{ item: Project | null; available: boolean }> {
  try {
    await connectToDatabase();
    const doc = await ProjectModel.findOne({ slug })
      .populate("primary")
      .populate("secondaries")
      .lean();
    const legacy = staticProjects.find((project) => project.slug === slug) ?? null;
    const selected = visibleProjectBySlug(doc, legacy);
    return { item: selected ? "_id" in selected ? mapProjectDoc(selected) : selected : null, available: true };
  } catch (err) {
    logPublicFailure("Failed to query project by slug from DB:", err);
    return { item: null, available: false };
  }
}
