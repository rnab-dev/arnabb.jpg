"use server";

import { publishedHomepageUses } from "../../../../lib/homepage/server";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import JournalEntryModel from "../../../../lib/db/models/JournalEntry";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { isPublicationStatus, isSafeSlug } from "../../../../lib/publication/policy";
import { journalPublicationError } from "../../../../lib/publication/server";

function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export async function createJournalAction(data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || !isPublicationStatus(data.status ?? "DRAFT")) return { error: "Invalid publication status." };
  if (Array.isArray(data.relatedPhotoIds) && data.relatedPhotoIds.some((id: unknown) => typeof id !== "string" || !isValidObjectId(id))) return { error: "Invalid related photograph ID." };
  if (data.coverImage && !isValidObjectId(data.coverImage)) return { error: "Invalid cover photograph ID." };
  if (data.relatedTrailId && !isValidObjectId(data.relatedTrailId)) return { error: "Invalid related trail ID." };
  await connectToDatabase();

  if (!data.title || !data.slug) {
    return { error: "Title and unique slug are required." };
  }
  if (!isSafeSlug(data.slug)) return { error: "Invalid journal slug." };

  const existing = await JournalEntryModel.findOne({ slug: data.slug });
  if (existing) {
    return { error: `Slug "${data.slug}" is already in use by another journal story.` };
  }

  const validRelatedPhotoIds = Array.isArray(data.relatedPhotoIds)
    ? data.relatedPhotoIds.filter(isValidObjectId).map((id: string) => new mongoose.Types.ObjectId(id))
    : [];

  try {
    const newDoc = {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      body: data.body || null,
      date: data.date ? new Date(data.date) : new Date(),
      coverImage: isValidObjectId(data.coverImage) ? new mongoose.Types.ObjectId(data.coverImage) : null,
      relatedTrailId: isValidObjectId(data.relatedTrailId) ? new mongoose.Types.ObjectId(data.relatedTrailId) : null,
      relatedPhotoIds: validRelatedPhotoIds,
      tags: Array.isArray(data.tags)
        ? data.tags.map((t: string) => t.trim()).filter(Boolean)
        : [],
      status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : "DRAFT",
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
    };

    if (newDoc.status === "PUBLISHED") {
      const error = await journalPublicationError(newDoc);
      if (error) return { error };
    }

    const created = await JournalEntryModel.create(newDoc);

    revalidatePath("/admin/journal");
    revalidatePath("/admin");
    revalidatePath("/journal");
    revalidatePath(`/journal/${data.slug}`);
    revalidatePath("/");

    return { success: true, id: created._id.toString() };
  } catch (error) {
    console.error("[CREATE_JOURNAL_ERROR]", error);
    return { error: "Failed to create journal story in database." };
  }
}

export async function updateJournalAction(id: string, data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || (data.status !== undefined && !isPublicationStatus(data.status))) return { error: "Invalid publication status." };
  if (Array.isArray(data.relatedPhotoIds) && data.relatedPhotoIds.some((photoId: unknown) => typeof photoId !== "string" || !isValidObjectId(photoId))) return { error: "Invalid related photograph ID." };
  if (data.coverImage && !isValidObjectId(data.coverImage)) return { error: "Invalid cover photograph ID." };
  if (data.relatedTrailId && !isValidObjectId(data.relatedTrailId)) return { error: "Invalid related trail ID." };
  if (!isValidObjectId(id)) {
    return { error: "Invalid journal entry ID." };
  }

  await connectToDatabase();
  const existing = await JournalEntryModel.findById(id);
  if (!existing) {
    return { error: "Journal story not found." };
  }
  if (data.slug !== undefined && data.slug !== existing.slug && !isSafeSlug(data.slug)) return { error: "Invalid journal slug." };
  if (existing.publishedAt && data.slug && data.slug !== existing.slug) return { error: "Previously published slugs are fixed until redirects are supported." };

  if (data.slug && data.slug !== existing.slug) {
    const duplicate = await JournalEntryModel.findOne({ slug: data.slug });
    if (duplicate) {
      return { error: `Slug "${data.slug}" is already in use.` };
    }
  }

  const validRelatedPhotoIds = Array.isArray(data.relatedPhotoIds)
    ? data.relatedPhotoIds.filter(isValidObjectId).map((pid: string) => new mongoose.Types.ObjectId(pid))
    : existing.relatedPhotoIds;

  const updateDoc: any = {
    title: data.title || existing.title,
    slug: data.slug || existing.slug,
    excerpt: data.excerpt !== undefined ? data.excerpt : existing.excerpt,
    body: data.body !== undefined ? data.body : existing.body,
    date: data.date ? new Date(data.date) : existing.date,
    coverImage: isValidObjectId(data.coverImage) ? new mongoose.Types.ObjectId(data.coverImage) : null,
    relatedTrailId: isValidObjectId(data.relatedTrailId) ? new mongoose.Types.ObjectId(data.relatedTrailId) : null,
    relatedPhotoIds: validRelatedPhotoIds,
    tags: Array.isArray(data.tags)
      ? data.tags.map((t: string) => t.trim()).filter(Boolean)
      : existing.tags,
    status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : existing.status,
  };

  if ((updateDoc.status !== "PUBLISHED" || updateDoc.slug !== existing.slug) && await publishedHomepageUses("journal", existing.slug)) return { error: "Remove this collection from the published homepage before unpublishing or changing its slug." };
  if (updateDoc.status === "PUBLISHED") {
    const error = await journalPublicationError(updateDoc);
    if (error) return { error };
  }

  if (updateDoc.status === "PUBLISHED" && existing.status !== "PUBLISHED") {
    updateDoc.publishedAt = existing.publishedAt || new Date();
  }

  try {
    await JournalEntryModel.updateOne({ _id: id }, { $set: updateDoc });

    revalidatePath("/admin/journal");
    revalidatePath("/admin");
    revalidatePath("/journal");
    revalidatePath(`/journal/${existing.slug}`);
    if (data.slug && data.slug !== existing.slug) {
      revalidatePath(`/journal/${data.slug}`);
    }
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("[UPDATE_JOURNAL_ERROR]", error);
    return { error: "Failed to update journal entry in database." };
  }
}

export async function deleteJournalAction(id: string) {
  await requireAdmin();
  if (!isValidObjectId(id)) {
    return { error: "Invalid journal entry ID." };
  }

  await connectToDatabase();
  const entry = await JournalEntryModel.findById(id);
  if (!entry) {
    return { error: "Journal story not found." };
  }

  if (await publishedHomepageUses("journal", entry.slug)) return { error: "Remove this collection from the published homepage before deleting it." };
  try {
    await JournalEntryModel.deleteOne({ _id: id });

    revalidatePath("/admin/journal");
    revalidatePath("/admin");
    revalidatePath("/journal");
    revalidatePath(`/journal/${entry.slug}`);
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("[DELETE_JOURNAL_ERROR]", error);
    return { error: "Failed to delete journal entry from database." };
  }
}

