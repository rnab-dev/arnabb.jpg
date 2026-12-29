"use server";

import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import PhotoModel from "../../../../lib/db/models/Photo";
import ProjectModel from "../../../../lib/db/models/Project";
import TrailModel from "../../../../lib/db/models/Trail";
import JournalEntryModel from "../../../../lib/db/models/JournalEntry";
import { deleteImage } from "../../../../lib/storage/cloudinary";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { isPublicationStatus, isSafeSlug } from "../../../../lib/publication/policy";
import { publishedPhotoDependencies, revalidatePhotoPublication } from "../../../../lib/publication/server";

// Validation helper for MongoDB ObjectId
function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export interface PhotoReference {
  type: "PROJECT" | "TRAIL" | "JOURNAL";
  id: string;
  title: string;
  slug: string;
}

/**
 * Checks all content collections to determine if a photo is referenced.
 */
export async function getPhotoReferencesAction(id: string): Promise<PhotoReference[]> {
  await requireAdmin();
  if (!isValidObjectId(id)) return [];

  await connectToDatabase();
  const objId = new mongoose.Types.ObjectId(id);

  const [projects, trails, journalEntries] = await Promise.all([
    ProjectModel.find({
      $or: [{ primary: objId }, { secondaries: objId }],
    }).select("title label slug").lean(),

    TrailModel.find({
      photoIds: objId,
    }).select("name slug").lean(),

    JournalEntryModel.find({
      $or: [{ coverImage: objId }, { relatedPhotoIds: objId }],
    }).select("title slug").lean(),
  ]);

  const refs: PhotoReference[] = [];

  projects.forEach((p: any) => {
    refs.push({
      type: "PROJECT",
      id: p._id.toString(),
      title: p.title || p.label || "Untitled Project",
      slug: p.slug,
    });
  });

  trails.forEach((t: any) => {
    refs.push({
      type: "TRAIL",
      id: t._id.toString(),
      title: t.name || "Untitled Trail",
      slug: t.slug,
    });
  });

  journalEntries.forEach((j: any) => {
    refs.push({
      type: "JOURNAL",
      id: j._id.toString(),
      title: j.title || "Untitled Journal Story",
      slug: j.slug,
    });
  });

  return refs;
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
  await connectToDatabase();

  const query: any = {};

  if (options?.status && options.status !== "ALL") {
    query.status = options.status;
  }

  if (options?.category && options.category !== "ALL") {
    query.category = options.category;
  }

  if (options?.search && options.search.trim()) {
    const q = options.search.trim();
    query.$or = [
      { title: { $regex: q, $options: "i" } },
      { slug: { $regex: q, $options: "i" } },
      { filename: { $regex: q, $options: "i" } },
    ];
  }

  const docs = await PhotoModel.find(query).sort({ createdAt: -1 }).lean();

  return docs.map((p) => ({
    _id: p._id.toString(),
    slug: p.slug,
    filename: p.filename,
    src: p.src,
    width: p.width,
    height: p.height,
    orientation: p.orientation || "landscape",
    title: p.title || p.filename,
    category: Array.isArray(p.category) ? p.category : [],
    year: p.year || "",
    status: p.status || "DRAFT",
    alt: p.alt || p.title || "",
  }));
}

/**
 * Bulk updates publication status for multiple photographs
 */
export async function bulkUpdatePhotoStatusAction(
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

  const photos = await PhotoModel.find({ _id: { $in: validIds } }).select("_id slug src status").lean();
  if (photos.length !== new Set(ids).size) return { error: "A selected photograph no longer exists." };
  if (status !== "PUBLISHED") {
    for (const photo of photos) {
      if (photo.status !== "PUBLISHED") continue;
      const dependencies = await publishedPhotoDependencies(photo);
      if (dependencies.length) return { error: `Cannot unpublish ${photo.slug}; used by ${dependencies.join(", ")}.` };
    }
  }

  const update: any = { status };
  if (status === "PUBLISHED") {
    update.publishedAt = new Date();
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
    const newDoc = {
      slug: data.slug,
      filename: data.filename, // public_id from cloudinary
      src: data.src, // secure_url from cloudinary
      width: Number(data.width),
      height: Number(data.height),
      alt: data.alt || data.title,
      orientation: data.orientation || "landscape",
      title: data.title,
      description: data.description || null,
      shortCaption: data.shortCaption || null,
      category: Array.isArray(data.category) ? data.category : [],
      tags: Array.isArray(data.tags) ? data.tags : [],
      location: data.location || null,
      country: data.country || null,
      year: data.year,
      featured: Boolean(data.featured),
      status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : "DRAFT",
      photographerNote: data.photographerNote || null,
      sortOrder: Number(data.sortOrder) || 0,
      projectId: isValidObjectId(data.projectId) ? new mongoose.Types.ObjectId(data.projectId) : null,
      trailId: isValidObjectId(data.trailId) ? new mongoose.Types.ObjectId(data.trailId) : null,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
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
  if (!data || typeof data !== "object" || (data.status !== undefined && !isPublicationStatus(data.status))) return { error: "Invalid publication status." };
  
  if (!isValidObjectId(id)) {
    return { error: "Invalid photo ID." };
  }

  await connectToDatabase();

  const existingPhoto = await PhotoModel.findById(id);
  if (!existingPhoto) {
    return { error: "Photo not found." };
  }
  if (data.slug !== undefined && data.slug !== existingPhoto.slug && !isSafeSlug(data.slug)) return { error: "Invalid photograph slug." };
  if (existingPhoto.publishedAt && data.slug && data.slug !== existingPhoto.slug) return { error: "Previously published slugs are fixed until redirects are supported." };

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
    projectId: isValidObjectId(data.projectId) ? new mongoose.Types.ObjectId(data.projectId) : null,
    trailId: isValidObjectId(data.trailId) ? new mongoose.Types.ObjectId(data.trailId) : null,
  };

  if (updateDoc.status === "PUBLISHED" && existingPhoto.status !== "PUBLISHED") {
    updateDoc.publishedAt = existingPhoto.publishedAt || new Date();
  }

  // If a new image was uploaded
  const isImageReplaced = data.filename && data.filename !== existingPhoto.filename;
  if (isImageReplaced) {
    updateDoc.filename = data.filename;
    updateDoc.src = data.src;
    updateDoc.width = Number(data.width);
    updateDoc.height = Number(data.height);
  }

  try {
    await PhotoModel.updateOne({ _id: id }, { $set: updateDoc });
  } catch (error) {
    console.error("[UPDATE_PHOTO_ERROR]", error);
    if (isImageReplaced && data.filename) {
      try {
        await deleteImage(data.filename);
      } catch (cleanupError) {
        console.error("[CLOUDINARY_CLEANUP_ERROR]", cleanupError);
      }
    }
    return { error: "Failed to update database." };
  }

  // DB update succeeded. Safely delete old Cloudinary asset if replaced.
  if (isImageReplaced && existingPhoto.filename) {
    try {
      await deleteImage(existingPhoto.filename);
    } catch (cleanupError) {
      console.error("[CLOUDINARY_OLD_ASSET_DELETE_ERROR]", cleanupError);
      revalidatePath("/admin/photos");
      revalidatePath("/admin");
      revalidatePhotoPublication();
      return { success: true, warning: "Photo updated, but failed to delete old image from Cloudinary." };
    }
  }

  revalidatePath("/admin/photos");
  revalidatePath("/admin");
  revalidatePath("/archive");
  revalidatePhotoPublication();
  return { success: true };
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

  const publicId = photo.filename;

  try {
    if (publicId) {
      await deleteImage(publicId);
    }
  } catch (error) {
    console.error("[CLOUDINARY_DELETE_ERROR]", error);
    return { error: "Failed to delete image from Cloudinary. Photo record not deleted." };
  }

  try {
    await PhotoModel.deleteOne({ _id: id });
    revalidatePath("/admin/photos");
    revalidatePath("/admin");
    revalidatePath("/archive");
    revalidatePhotoPublication();
    return { success: true };
  } catch (error) {
    console.error("[DELETE_PHOTO_ERROR]", error);
    return { error: "Image deleted from Cloudinary, but failed to delete database record." };
  }
}
