"use server";

import { photoReadiness } from "../../../../lib/publication/readiness";
import { coordinatePublication } from "../../../../lib/publication/coordination";
import { libraryQuery, PAGE_SIZE, metadataError, mergeTags, type LibraryOptions } from "../../../../lib/media/library";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import PhotoModel from "../../../../lib/db/models/Photo";
import ProjectModel from "../../../../lib/db/models/Project";
import TrailModel from "../../../../lib/db/models/Trail";
import JournalEntryModel from "../../../../lib/db/models/JournalEntry";
import { verifyUploadedAsset } from "../../../../lib/storage/cloudinary";
import { validUploadResult } from "../../../../lib/media/upload-validation";
import { inspectPhotoReferences } from "../../../../lib/media/references";
import { revalidatePath } from "../../../../lib/publication/invalidation";
import mongoose from "mongoose";
import { isPublicationStatus, isSafeSlug } from "../../../../lib/publication/policy";
import { publishedPhotoDependencies, revalidatePhotoPublication } from "../../../../lib/publication/server";

// Validation helper for MongoDB ObjectId
function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export interface PhotoReference {
  type: "PROJECT" | "TRAIL" | "JOURNAL" | "HOMEPAGE" | "LEGACY" | "REVERSE";
  id: string;
  title: string;
  slug: string;
  roles?: string[];
  status?: string;
}

/**
 * Checks all content collections to determine if a photo is referenced.
 */
export async function getPhotoReferencesAction(id: string): Promise<PhotoReference[]> {
  await requireAdmin();
  if (!isValidObjectId(id)) return [];

  await connectToDatabase();
  const photo = await PhotoModel.findById(id).lean();
  return photo ? inspectPhotoReferences(photo) : [];

}

/**
 * Fetches all photos formatted specifically for the reusable Media Picker
 */
export async function getLibraryPhotosAction(options?: {
  search?: string;
  category?: string;
  status?: string;
}) {
  await requireAdmin();
  const result = await browseLibraryAction(options);
  if (!result.available) throw new Error("Library unavailable");
  return result.photos;

}

/**
 * Bulk updates publication status for multiple photographs
 */
export async function bulkUpdatePhotoStatusAction(
  ids: string[],
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED"
) {
 await requireAdmin();
 return coordinatePublication(() => bulkUpdatePhotoStatusActionChecked(ids, status));
}
async function bulkUpdatePhotoStatusActionChecked(
  ids: string[],
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED"
) {
  await requireAdmin();
  if (!isPublicationStatus(status) || !Array.isArray(ids) || ids.length === 0 || ids.length > 100 || ids.some((id) => !isValidObjectId(id))) {
    return { error: "Invalid photo IDs or publication status." };
  }
  const validIds = ids.filter(isValidObjectId).map((id) => new mongoose.Types.ObjectId(id));
  if (validIds.length === 0) {
    return { error: "No valid photo IDs provided." };
  }

  await connectToDatabase();

  const photos = await PhotoModel.find({ _id: { $in: validIds } }).lean();
  if (photos.length !== new Set(ids).size) return { error: "A selected photograph no longer exists." };
  if (status === "PUBLISHED") for (const photo of photos) { const report=photoReadiness(photo);if(report.blockers.length)return {error:`${photo.slug}: ${report.blockers.join(" ")}`}; }
  if (status !== "PUBLISHED") {
    for (const photo of photos) {
      if (photo.status !== "PUBLISHED") continue;
      const dependencies = await publishedPhotoDependencies(photo);
      if (dependencies.length) return { error: `Cannot unpublish ${photo.slug}; used by ${dependencies.join(", ")}.` };
    }
  }

  const update: any = { status };
  if (status === "PUBLISHED") {
    await PhotoModel.updateMany({ _id: { $in: validIds }, publishedAt: null }, { $set: { publishedAt: new Date() } });
  }

  try {
    const result = await PhotoModel.updateMany(
      { _id: { $in: validIds } },
      { $set: update }
    );

    revalidatePath("/admin/photos");
    revalidatePath("/admin");
    revalidatePath("/archive");
    revalidatePhotoPublication();

    return { success: true, count: result.modifiedCount };
  } catch (error) {
    console.error("[BULK_UPDATE_PHOTO_STATUS_ERROR]", error);
    return { error: "Failed to update selected photos." };
  }
}

export async function createPhotoAction(data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || !isPublicationStatus(data.status ?? "DRAFT")) return { error: "Invalid publication status." };
  const validation = metadataError(data);
  if (validation) return { error: validation };
  await connectToDatabase();

  // Basic validation
  if (!data.slug || !data.filename || !data.src || !data.title || !data.year) {
    return { error: "Missing required fields." };
  }
  if (!isSafeSlug(data.slug)) return { error: "Invalid photograph slug." };

  // Check for duplicate slug
  const existing = await PhotoModel.findOne({ slug: data.slug });
  if (existing) {
    return { error: `Slug "${data.slug}" is already in use.` };
  }

  try {
    const asset = await verifyUploadedAsset(data.filename);
    if (!validUploadResult(asset) || asset.secure_url !== data.src || asset.width !== Number(data.width) || asset.height !== Number(data.height)) return { error: "Upload metadata does not match the owned storage asset." };
    if (await PhotoModel.exists({ filename: data.filename })) return { error: "This asset is already in the media library. Reuse the existing photograph." };
    const newDoc = {
      slug: data.slug,
      filename: data.filename, // public_id from cloudinary
      src: data.src, // secure_url from cloudinary
      width: Number(data.width),
      height: Number(data.height),
      alt: data.alt || data.title,
      orientation: Number(data.height) > Number(data.width) ? "portrait" : "landscape",
      title: data.title,
      description: data.description || null,
      shortCaption: data.shortCaption || null,
      category: Array.isArray(data.category) ? data.category : [],
      tags: Array.isArray(data.tags) ? data.tags : [],
      location: data.location || null,
      country: data.country || null,
      year: data.year,
      featured: Boolean(data.featured),
      status: "DRAFT" as const,
      photographerNote: data.photographerNote || null,
      sortOrder: Number(data.sortOrder) || 0,
      projectId: null,
      trailId: null,
      publishedAt: null,
    };

    const created = await PhotoModel.create(newDoc);
    revalidatePath("/admin/photos");
    revalidatePath("/admin");
    revalidatePath("/archive");
    revalidatePhotoPublication();
    return { success: true, id: created._id.toString() };
  } catch (error) {
    console.error("[CREATE_PHOTO_ERROR]", error);
    return { error: "Failed to save to database." };
  }
}

export async function updatePhotoAction(id: string, data: any) {
 await requireAdmin();
 return coordinatePublication(() => updatePhotoActionChecked(id, data));
}
async function updatePhotoActionChecked(id: string, data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || (data.status !== undefined && !isPublicationStatus(data.status))) return { error: "Invalid publication status." };
  
  if (!isValidObjectId(id)) {
    return { error: "Invalid photo ID." };
  }

  const validation = metadataError(data);
  if (validation) return { error: validation };
  await connectToDatabase();

  const existingPhoto = await PhotoModel.findById(id);
  if (!existingPhoto) {
    return { error: "Photo not found." };
  }
  if (data.updatedAt !== undefined && (!Number.isFinite(new Date(data.updatedAt).getTime()) || new Date(data.updatedAt).getTime() !== existingPhoto.updatedAt?.getTime())) return {error:"Photograph changed in another editor. Reload before saving."};
  if (data.slug !== undefined && data.slug !== existingPhoto.slug && !isSafeSlug(data.slug)) return { error: "Invalid photograph slug." };
  if ((existingPhoto.publishedAt || existingPhoto.status === "PUBLISHED") && data.slug && data.slug !== existingPhoto.slug) return { error: "Previously published slugs are fixed until redirects are supported." };

  if ((data.status && data.status !== "PUBLISHED" && existingPhoto.status === "PUBLISHED") || (data.slug && data.slug !== existingPhoto.slug) || (data.filename && data.filename !== existingPhoto.filename)) {
    const dependencies = await publishedPhotoDependencies(existingPhoto);
    if (dependencies.length) return { error: `Photograph is used by ${dependencies.join(", ")}. Update those collections first.` };
  }

  // Check for duplicate slug
  if (data.slug && data.slug !== existingPhoto.slug) {
    const duplicate = await PhotoModel.findOne({ slug: data.slug });
    if (duplicate) {
      return { error: `Slug "${data.slug}" is already in use.` };
    }
  }

  // Construct safe update payload
  const updateDoc: any = {
    slug: data.slug || existingPhoto.slug,
    title: data.title || existingPhoto.title,
    alt: data.alt || existingPhoto.alt,
    orientation: data.orientation || existingPhoto.orientation,
    description: data.description || null,
    shortCaption: data.shortCaption || null,
    category: Array.isArray(data.category) ? data.category : existingPhoto.category,
    tags: Array.isArray(data.tags) ? data.tags : existingPhoto.tags,
    location: data.location || null,
    country: data.country || null,
    year: data.year || existingPhoto.year,
    featured: Boolean(data.featured),
    status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : existingPhoto.status,
    photographerNote: data.photographerNote || null,
    sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : existingPhoto.sortOrder,
    projectId: existingPhoto.projectId,
    trailId: existingPhoto.trailId,
  };

  if (updateDoc.status === "PUBLISHED" && existingPhoto.status !== "PUBLISHED") {
    updateDoc.publishedAt = existingPhoto.publishedAt || new Date();
  }

  if ((data.filename && data.filename !== existingPhoto.filename) || (data.src && data.src !== existingPhoto.src)) {
    return { error: "Asset replacement is disabled until recoverable media cleanup is available. Upload a separate photograph instead." };
  }
  if (updateDoc.status === "PUBLISHED") { const report=photoReadiness({...existingPhoto.toObject(),...updateDoc});if(report.blockers.length)return {error:report.blockers.join(" ")}; }
  try {
    await PhotoModel.updateOne({ _id: id }, { $set: updateDoc });
  } catch {
    return { error: "Failed to update database. Original photograph retained." };
  }
  const saved = await PhotoModel.findById(id).select("updatedAt").lean();
  revalidatePath("/admin/photos");
  revalidatePath("/admin");
  revalidatePhotoPublication();
  return { success: true, updatedAt: saved?.updatedAt?.toISOString() };
}

export async function deletePhotoAction(id: string) {
  await requireAdmin();
  
  if (!isValidObjectId(id)) {
    return { error: "Invalid photo ID." };
  }

  await connectToDatabase();

  const photo = await PhotoModel.findById(id);
  if (!photo) {
    return { error: "Photo not found." };
  }

  // Check if photo is referenced by any project, trail, or journal entry
  const references = await getPhotoReferencesAction(id);
  const publishedDependencies = await publishedPhotoDependencies(photo, false);
  if (references.length > 0 || publishedDependencies.length > 0) {
    const refNames = references.map((r) => `${r.type}: "${r.title}"`).join(", ");
    return {
      error: `Cannot delete a referenced photograph. Remove it from collections first: ${[refNames, ...publishedDependencies].filter(Boolean).join(", ")}.`,
      references,
    };
  }

  return { error: "Permanent deletion is disabled until durable cleanup and reference locking are available. The photograph and original asset have been retained." };
}

export async function browseLibraryAction(options: LibraryOptions = {}) {
  await requireAdmin();
  const { query, sort, skip } = libraryQuery(options);
  try {
    await connectToDatabase();
    const [photos, total] = await Promise.all([PhotoModel.find(query).sort(sort).skip(skip).limit(PAGE_SIZE).lean(), PhotoModel.countDocuments(query)]);
    return { available: true, total, photos: photos.map(photo => ({ ...JSON.parse(JSON.stringify(photo)), _id: String(photo._id) })) };
  } catch { return { available: false, total: 0, photos: [] }; }
}

export async function libraryFacetsAction() {
  await requireAdmin();
  await connectToDatabase();
  const [category, orientation, location, year] = await Promise.all([PhotoModel.distinct("category"), PhotoModel.distinct("orientation"), PhotoModel.distinct("location"), PhotoModel.distinct("year")]);
  return { category, orientation, location, year };
}

export async function resolveLibrarySelectionAction(ids: string[]) {
  await requireAdmin();
  if (!Array.isArray(ids) || ids.length > 100 || ids.some(id => !isValidObjectId(id))) throw new Error("Invalid selection");
  await connectToDatabase();
  const photos = await PhotoModel.find({ _id: { $in: ids } }).lean();
  return JSON.parse(JSON.stringify(photos)).map(photo => ({ ...photo, _id: String(photo._id) }));
}

export async function bulkMetadataAction(ids: string[], changes: { category?: string[]; addTags?: string[]; removeTags?: string[]; featured?: boolean; archive?: boolean }) {
  await requireAdmin();
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 100 || ids.some(id => !isValidObjectId(id)) || !changes || typeof changes !== "object") return { error: "Select 1–100 valid photographs.", results: [] };
  if (changes.archive !== undefined && typeof changes.archive !== "boolean") return { error: "Invalid archive state.", results: [] };
  const validation = metadataError({ category: changes.category, tags: changes.addTags, featured: changes.featured }) || metadataError({ tags: changes.removeTags });
  if (validation) return { error: validation, results: [] };
  await connectToDatabase();
  const results: { id: string; error?: string }[] = [];
  for (const id of [...new Set(ids)]) {
    try {
      const outcome = await coordinatePublication(async () => {
        const photo = await PhotoModel.findById(id).lean();
        if (!photo) return { error: "Photograph not found." };
        const payload = { ...photo, category: changes.category ?? photo.category, tags: mergeTags(photo.tags ?? [], changes.addTags ?? [], changes.removeTags ?? []), featured: changes.featured ?? photo.featured, status: changes.archive ? "ARCHIVED" : photo.status };
        return updatePhotoAction(id, payload);
      });
      results.push({ id, ...(outcome.error ? { error: outcome.error } : {}) });
    } catch { results.push({ id, error: "Save failed; reload before retrying." }); }
  }
  return { results };
}
