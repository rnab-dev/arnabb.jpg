import { publishedHomepageUses } from "../homepage/server";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import PhotoModel from "../db/models/Photo";
import ProjectModel from "../db/models/Project";
import TrailModel from "../db/models/Trail";
import JournalEntryModel from "../db/models/JournalEntry";
import { projects as legacyProjects } from "../data/projects";
import { journalInlineSources, projectPhotoKeys, validStoryBlocks } from "./policy";

function keyMatches(keys: string[], photo: { _id: unknown; slug: string }): boolean {
  return keys.includes(String(photo._id)) || keys.includes(photo.slug);
}

async function unpublishedPhotoError(keys: string[]): Promise<string | null> {
  if (keys.length === 0) return null;
  const ids = keys.filter((key) => mongoose.Types.ObjectId.isValid(key));
  const photos = await PhotoModel.find({
    status: "PUBLISHED",
    $or: [{ _id: { $in: ids } }, { slug: { $in: keys } }],
  }).select("_id slug").lean();
  if (keys.some((key) => !photos.some((photo) => keyMatches([key], photo)))) {
    return "Publish the referenced photographs before publishing this collection.";
  }
  return null;
}

export async function projectPublicationError(project: { primary?: unknown; secondaries?: unknown; storyBlocks?: unknown }): Promise<string | null> {
  if (!project.primary) return "A primary photograph is required.";
  if (!validStoryBlocks(project.storyBlocks ?? [])) return "A story block is incomplete or unsupported.";
  return unpublishedPhotoError(projectPhotoKeys(project));
}

export async function trailPublicationError(photoIds: unknown): Promise<string | null> {
  if (!Array.isArray(photoIds) || photoIds.length === 0) return "At least one published photograph is required.";
  return unpublishedPhotoError(photoIds.map(String));
}

export async function journalPublicationError(entry: { coverImage?: unknown; relatedPhotoIds?: unknown; relatedTrailId?: unknown; body?: unknown }): Promise<string | null> {
  const keys = [entry.coverImage, ...(Array.isArray(entry.relatedPhotoIds) ? entry.relatedPhotoIds : [])]
    .filter(Boolean).map(String);
  const photoError = await unpublishedPhotoError(keys);
  if (photoError) return photoError;
  const sources = journalInlineSources(entry.body);
  if (sources.length) {
    const photos = await PhotoModel.find({ $or: [{ src: { $in: sources } }, { _id: { $in: sources.filter(source => /^photo:[a-f\d]{24}$/i.test(source)).map(source => source.slice(6)) } }], status: "PUBLISHED" }).select("src _id").lean();
    const publishedSources = new Set(photos.flatMap((photo) => [photo.src, `photo:${photo._id}`]));
    if (sources.some((source) => !publishedSources.has(/^photo:/i.test(source) ? source.toLowerCase() : source))) return "Publish the inline photographs before publishing this journal entry.";
  }
  if (entry.relatedTrailId) {
    const trail = await TrailModel.exists({ _id: entry.relatedTrailId, status: "PUBLISHED" });
    if (!trail) return "Publish the related trail before publishing this journal entry.";
  }
  return null;
}

/** Check published uses, including snapshot-style story blocks and inline Markdown. */
export async function publishedPhotoDependencies(photo: { _id: unknown; slug: string; src: string }, publishedOnly = true): Promise<string[]> {
  const state: { status?: "PUBLISHED" } = publishedOnly ? { status: "PUBLISHED" } : {};
  const [projects, trails, journal, managedLegacySlugs] = await Promise.all([
    ProjectModel.find(state).select("title primary secondaries storyBlocks").lean(),
    TrailModel.find({ ...state, $or: [{ photoIds: photo._id }, { coverImage: photo._id }, { "chapters.photos.photoId": String(photo._id) }] }).select("name").lean(),
    JournalEntryModel.find(state).select("title coverImage relatedPhotoIds body").lean(),
    ProjectModel.find({ slug: { $in: legacyProjects.map((project) => project.slug) } }).select("slug").lean(),
  ]);
  const dependencies: string[] = [];
  if (await publishedHomepageUses("photo", photo.slug)) dependencies.push("Published homepage");
  for (const project of projects) if (keyMatches(projectPhotoKeys(project), photo)) dependencies.push(`Series: ${project.title}`);
  for (const trail of trails) dependencies.push(`Trail: ${trail.name}`);
  for (const entry of journal) {
    const keys = [entry.coverImage, ...(entry.relatedPhotoIds ?? [])].filter(Boolean).map(String);
    if (keys.includes(String(photo._id)) || journalInlineSources(entry.body).some(source => source === photo.src || source.toLowerCase() === `photo:${photo._id}`)) dependencies.push(`Journal: ${entry.title}`);
  }
  const owned = new Set(managedLegacySlugs.map((project) => project.slug));
  for (const project of legacyProjects) {
    if (!owned.has(project.slug) && projectPhotoKeys(project).includes(photo.slug)) dependencies.push(`Legacy series: ${project.title}`);
  }
  return dependencies;
}

export const PHOTO_PUBLIC_PATHS = ["/", "/archive", "/work", "/trails", "/journal"] as const;
export const PHOTO_DETAIL_PATTERNS = ["/photo/[slug]", "/work/[slug]", "/trails/[slug]", "/journal/[slug]"] as const;

export function revalidatePhotoPublication() {
  for (const path of PHOTO_PUBLIC_PATHS) revalidatePath(path);
  for (const path of PHOTO_DETAIL_PATTERNS) revalidatePath(path, "page");
}
