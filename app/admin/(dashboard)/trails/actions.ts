"use server";

import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import TrailModel from "../../../../lib/db/models/Trail";
import PhotoModel from "../../../../lib/db/models/Photo";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import JournalEntryModel from "../../../../lib/db/models/JournalEntry";
import { isPublicationStatus, isSafeSlug } from "../../../../lib/publication/policy";
import { trailPublicationError } from "../../../../lib/publication/server";

function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export async function createTrailAction(data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || !isPublicationStatus(data.status ?? "DRAFT")) return { error: "Invalid publication status." };
  if (Array.isArray(data.photoIds) && data.photoIds.some((id: unknown) => typeof id !== "string" || !isValidObjectId(id))) return { error: "Invalid photograph ID." };
  await connectToDatabase();

  if (!data.name || !data.slug) {
    return { error: "Name and unique slug are required." };
  }
  if (!isSafeSlug(data.slug)) return { error: "Invalid trail slug." };

  const existing = await TrailModel.findOne({ slug: data.slug });
  if (existing) {
    return { error: `Slug "${data.slug}" is already in use by another trail.` };
  }

  const validPhotoIds = Array.isArray(data.photoIds)
    ? data.photoIds.filter(isValidObjectId).map((id: string) => new mongoose.Types.ObjectId(id))
    : [];
  if (data.status === "PUBLISHED") {
    const error = await trailPublicationError(validPhotoIds);
    if (error) return { error };
  }

  try {
    const newDoc = {
      name: data.name,
      slug: data.slug,
      location: data.location || null,
      country: data.country || null,
      date: data.date ? new Date(data.date) : null,
      shortDescription: data.shortDescription || null,
      diary: data.diary || null,
      howToGetThere: data.howToGetThere || null,
      gettingAround: data.gettingAround || null,
      photographyNotes: data.photographyNotes || null,
      favouriteSpots: Array.isArray(data.favouriteSpots)
        ? data.favouriteSpots.map((s: string) => s.trim()).filter(Boolean)
        : [],
      days: data.days ? Number(data.days) : null,
      photoIds: validPhotoIds,
      status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : "DRAFT",
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
    };

    const created = await TrailModel.create(newDoc);

    // If photos are associated, also update Photo.trailId
    if (validPhotoIds.length > 0) {
      await PhotoModel.updateMany(
        { _id: { $in: validPhotoIds } },
        { $set: { trailId: created._id } }
      );
    }

    revalidatePath("/admin/trails");
    revalidatePath("/admin");
    revalidatePath("/trails");
    revalidatePath(`/trails/${data.slug}`);
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");

    return { success: true, id: created._id.toString() };
  } catch (error) {
    console.error("[CREATE_TRAIL_ERROR]", error);
    return { error: "Failed to create trail in database." };
  }
}

export async function updateTrailAction(id: string, data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || (data.status !== undefined && !isPublicationStatus(data.status))) return { error: "Invalid publication status." };
  if (Array.isArray(data.photoIds) && data.photoIds.some((photoId: unknown) => typeof photoId !== "string" || !isValidObjectId(photoId))) return { error: "Invalid photograph ID." };
  if (!isValidObjectId(id)) {
    return { error: "Invalid trail ID." };
  }

  await connectToDatabase();
  const existing = await TrailModel.findById(id);
  if (!existing) {
    return { error: "Trail not found." };
  }
  if (data.slug !== undefined && data.slug !== existing.slug && !isSafeSlug(data.slug)) return { error: "Invalid trail slug." };
  if (existing.publishedAt && data.slug && data.slug !== existing.slug) return { error: "Previously published slugs are fixed until redirects are supported." };

  if (data.slug && data.slug !== existing.slug) {
    const duplicate = await TrailModel.findOne({ slug: data.slug });
    if (duplicate) {
      return { error: `Slug "${data.slug}" is already in use.` };
    }
  }

  const validPhotoIds = Array.isArray(data.photoIds)
    ? data.photoIds.filter(isValidObjectId).map((pid: string) => new mongoose.Types.ObjectId(pid))
    : existing.photoIds;

  const updateDoc: any = {
    name: data.name || existing.name,
    slug: data.slug || existing.slug,
    location: data.location !== undefined ? data.location : existing.location,
    country: data.country !== undefined ? data.country : existing.country,
    date: data.date ? new Date(data.date) : existing.date,
    shortDescription: data.shortDescription !== undefined ? data.shortDescription : existing.shortDescription,
    diary: data.diary !== undefined ? data.diary : existing.diary,
    howToGetThere: data.howToGetThere !== undefined ? data.howToGetThere : existing.howToGetThere,
    gettingAround: data.gettingAround !== undefined ? data.gettingAround : existing.gettingAround,
    photographyNotes: data.photographyNotes !== undefined ? data.photographyNotes : existing.photographyNotes,
    favouriteSpots: Array.isArray(data.favouriteSpots)
      ? data.favouriteSpots.map((s: string) => s.trim()).filter(Boolean)
      : existing.favouriteSpots,
    days: data.days !== undefined ? (data.days ? Number(data.days) : null) : existing.days,
    photoIds: validPhotoIds,
    status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : existing.status,
  };
  if (existing.status === "PUBLISHED" && updateDoc.status !== "PUBLISHED") {
    const dependent = await JournalEntryModel.exists({ relatedTrailId: id, status: "PUBLISHED" });
    if (dependent) return { error: "Unpublish related journal entries before unpublishing this trail." };
  }
  if (updateDoc.status === "PUBLISHED") {
    const error = await trailPublicationError(validPhotoIds);
    if (error) return { error };
  }

  if (updateDoc.status === "PUBLISHED" && existing.status !== "PUBLISHED") {
    updateDoc.publishedAt = existing.publishedAt || new Date();
  }

  try {
    await TrailModel.updateOne({ _id: id }, { $set: updateDoc });

    // Update Photo.trailId references
    const trailObjId = new mongoose.Types.ObjectId(id);
    await PhotoModel.updateMany(
      { trailId: trailObjId, _id: { $nin: validPhotoIds } },
      { $set: { trailId: null } }
    );
    if (validPhotoIds.length > 0) {
      await PhotoModel.updateMany(
        { _id: { $in: validPhotoIds } },
        { $set: { trailId: trailObjId } }
      );
    }

    revalidatePath("/admin/trails");
    revalidatePath("/admin");
    revalidatePath("/trails");
    revalidatePath(`/trails/${existing.slug}`);
    if (data.slug && data.slug !== existing.slug) {
      revalidatePath(`/trails/${data.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");
    revalidatePath("/journal");
    revalidatePath("/journal/[slug]", "page");

    return { success: true };
  } catch (error) {
    console.error("[UPDATE_TRAIL_ERROR]", error);
    return { error: "Failed to update trail in database." };
  }
}

export async function deleteTrailAction(id: string) {
  await requireAdmin();
  if (!isValidObjectId(id)) {
    return { error: "Invalid trail ID." };
  }

  await connectToDatabase();
  const trail = await TrailModel.findById(id);
  if (!trail) {
    return { error: "Trail not found." };
  }
  if (await JournalEntryModel.exists({ relatedTrailId: id, status: "PUBLISHED" })) return { error: "Unpublish related journal entries before deleting this trail." };

  try {
    // Unlink photos that pointed to this trail
    const trailObjId = new mongoose.Types.ObjectId(id);
    await PhotoModel.updateMany({ trailId: trailObjId }, { $set: { trailId: null } });

    await TrailModel.deleteOne({ _id: id });

    revalidatePath("/admin/trails");
    revalidatePath("/admin");
    revalidatePath("/trails");
    revalidatePath(`/trails/${trail.slug}`);
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");
    revalidatePath("/journal");
    revalidatePath("/journal/[slug]", "page");

    return { success: true };
  } catch (error) {
    console.error("[DELETE_TRAIL_ERROR]", error);
    return { error: "Failed to delete trail from database." };
  }
}

