"use server";

import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import PhotoModel from "../../../../lib/db/models/Photo";
import { deleteImage } from "../../../../lib/storage/cloudinary";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

// Validation helper for MongoDB ObjectId
function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export async function createPhotoAction(data: any) {
  await requireAdmin();
  await connectToDatabase();

  // Basic validation
  if (!data.slug || !data.filename || !data.src || !data.title || !data.year) {
    return { error: "Missing required fields." };
  }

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
    return { success: true, id: created._id.toString() };
  } catch (error) {
    console.error("[CREATE_PHOTO_ERROR]", error);
    return { error: "Failed to save to database." };
  }
}

export async function updatePhotoAction(id: string, data: any) {
  await requireAdmin();
  
  if (!isValidObjectId(id)) {
    return { error: "Invalid photo ID." };
  }

  await connectToDatabase();

  const existingPhoto = await PhotoModel.findById(id);
  if (!existingPhoto) {
    return { error: "Photo not found." };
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
    // As requested: if DB update fails, attempt to delete the newly uploaded Cloudinary asset if it was a replacement
    if (isImageReplaced && data.filename) {
      try {
        await deleteImage(data.filename);
      } catch (cleanupError) {
        console.error("[CLOUDINARY_CLEANUP_ERROR]", cleanupError);
      }
    }
    return { error: "Failed to update database." };
  }

  // DB update succeeded. Now safely delete old Cloudinary asset if replaced.
  if (isImageReplaced && existingPhoto.filename) {
    try {
      await deleteImage(existingPhoto.filename);
    } catch (cleanupError) {
      console.error("[CLOUDINARY_OLD_ASSET_DELETE_ERROR]", cleanupError);
      return { success: true, warning: "Photo updated, but failed to delete old image from Cloudinary." };
    }
  }

  revalidatePath("/admin/photos");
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
    return { success: true };
  } catch (error) {
    console.error("[DELETE_PHOTO_ERROR]", error);
    return { error: "Image deleted from Cloudinary, but failed to delete database record." };
  }
}
