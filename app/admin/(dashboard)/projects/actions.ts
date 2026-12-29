"use server";

import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import ProjectModel from "../../../../lib/db/models/Project";
import PhotoModel from "../../../../lib/db/models/Photo";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { projects as legacyProjects } from "../../../../lib/data/projects";
import { isPublicationStatus, isSafeSlug } from "../../../../lib/publication/policy";
import { projectPublicationError } from "../../../../lib/publication/server";

function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id);
}

export async function createProjectAction(data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || !isPublicationStatus(data.status ?? "DRAFT")) return { error: "Invalid publication status." };
  if (Array.isArray(data.secondaries) && data.secondaries.some((id: unknown) => typeof id !== "string" || !isValidObjectId(id))) return { error: "Invalid secondary photograph ID." };
  await connectToDatabase();

  if (!data.title || !data.slug || !data.primary) {
    return { error: "Title, unique slug, and primary photograph are required." };
  }
  if (!isSafeSlug(data.slug)) return { error: "Invalid series slug." };
  if (legacyProjects.some((project) => project.slug === data.slug)) return { error: "This slug belongs to a legacy series. Choose another slug." };

  const existing = await ProjectModel.findOne({ slug: data.slug });
  if (existing) {
    return { error: `Slug "${data.slug}" is already in use by another project.` };
  }

  const validPrimary = isValidObjectId(data.primary)
    ? new mongoose.Types.ObjectId(data.primary)
    : null;

  if (!validPrimary) {
    return { error: "A valid primary photo is required." };
  }

  const validSecondaries = Array.isArray(data.secondaries)
    ? data.secondaries.filter(isValidObjectId).map((id: string) => new mongoose.Types.ObjectId(id))
    : [];

  if (data.status === "PUBLISHED") {
    const error = await projectPublicationError({ primary: validPrimary, secondaries: validSecondaries, storyBlocks: data.storyBlocks ?? [] });
    if (error) return { error };
  }

  try {
    const newDoc = {
      title: data.title,
      slug: data.slug,
      label: data.label || `PROJECT ${data.year || new Date().getFullYear()}`,
      year: data.year || new Date().getFullYear().toString(),
      category: data.category || "PORTFOLIO",
      location: data.location || "UNSPECIFIED",
      description: data.description || "",
      tags: Array.isArray(data.tags)
        ? data.tags.map((t: string) => t.trim()).filter(Boolean)
        : [],
      theme: ["ivory", "gray", "black", "ochre", "yellow"].includes(data.theme)
        ? (data.theme === "yellow" ? "ochre" : data.theme)
        : "ivory",
      primary: validPrimary,
      secondaries: validSecondaries,
      storyBlocks: Array.isArray(data.storyBlocks) ? data.storyBlocks : [],
      status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : "DRAFT",
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
    };

    const created = await ProjectModel.create(newDoc);

    // Link photos to this project
    const allPhotoIds = [validPrimary, ...validSecondaries];
    await PhotoModel.updateMany(
      { _id: { $in: allPhotoIds } },
      { $set: { projectId: created._id } }
    );

    revalidatePath("/admin/projects");
    revalidatePath("/admin");
    revalidatePath("/work");
    revalidatePath(`/work/${data.slug}`);
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");

    return { success: true, id: created._id.toString() };
  } catch (error) {
    console.error("[CREATE_PROJECT_ERROR]", error);
    return { error: "Failed to create project in database." };
  }
}

export async function updateProjectAction(id: string, data: any) {
  await requireAdmin();
  if (!data || typeof data !== "object" || (data.status !== undefined && !isPublicationStatus(data.status))) return { error: "Invalid publication status." };
  if (Array.isArray(data.secondaries) && data.secondaries.some((photoId: unknown) => typeof photoId !== "string" || !isValidObjectId(photoId))) return { error: "Invalid secondary photograph ID." };
  if (!isValidObjectId(id)) {
    return { error: "Invalid project ID." };
  }

  await connectToDatabase();
  const existing = await ProjectModel.findById(id);
  if (!existing) {
    return { error: "Project not found." };
  }
  if (data.slug !== undefined && data.slug !== existing.slug && !isSafeSlug(data.slug)) return { error: "Invalid series slug." };
  if (existing.publishedAt && data.slug && data.slug !== existing.slug) return { error: "Previously published slugs are fixed until redirects are supported." };
  if (data.slug && data.slug !== existing.slug && legacyProjects.some((project) => project.slug === data.slug)) return { error: "This slug belongs to a legacy series." };

  if (data.slug && data.slug !== existing.slug) {
    const duplicate = await ProjectModel.findOne({ slug: data.slug });
    if (duplicate) {
      return { error: `Slug "${data.slug}" is already in use.` };
    }
  }

  const validPrimary = isValidObjectId(data.primary)
    ? new mongoose.Types.ObjectId(data.primary)
    : existing.primary;

  const validSecondaries = Array.isArray(data.secondaries)
    ? data.secondaries.filter(isValidObjectId).map((pid: string) => new mongoose.Types.ObjectId(pid))
    : existing.secondaries;

  const updateDoc: any = {
    title: data.title || existing.title,
    slug: data.slug || existing.slug,
    label: data.label !== undefined ? data.label : existing.label,
    year: data.year !== undefined ? data.year : existing.year,
    category: data.category !== undefined ? data.category : existing.category,
    location: data.location !== undefined ? data.location : existing.location,
    description: data.description !== undefined ? data.description : existing.description,
    tags: Array.isArray(data.tags)
      ? data.tags.map((t: string) => t.trim()).filter(Boolean)
      : existing.tags,
    theme: ["ivory", "gray", "black", "ochre", "yellow"].includes(data.theme)
      ? (data.theme === "yellow" ? "ochre" : data.theme)
      : existing.theme,
    primary: validPrimary,
    secondaries: validSecondaries,
    storyBlocks: Array.isArray(data.storyBlocks) ? data.storyBlocks : existing.storyBlocks,
    status: ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status) ? data.status : existing.status,
  };

  if (updateDoc.status === "PUBLISHED") {
    const error = await projectPublicationError(updateDoc);
    if (error) return { error };
  }

  if (updateDoc.status === "PUBLISHED" && existing.status !== "PUBLISHED") {
    updateDoc.publishedAt = existing.publishedAt || new Date();
  }

  try {
    await ProjectModel.updateOne({ _id: id }, { $set: updateDoc });

    // Update Photo.projectId references
    const projObjId = new mongoose.Types.ObjectId(id);
    const allPhotoIds = [validPrimary, ...validSecondaries];
    await PhotoModel.updateMany(
      { projectId: projObjId, _id: { $nin: allPhotoIds } },
      { $set: { projectId: null } }
    );
    await PhotoModel.updateMany(
      { _id: { $in: allPhotoIds } },
      { $set: { projectId: projObjId } }
    );

    revalidatePath("/admin/projects");
    revalidatePath("/admin");
    revalidatePath("/work");
    revalidatePath(`/work/${existing.slug}`);
    if (data.slug && data.slug !== existing.slug) {
      revalidatePath(`/work/${data.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");

    return { success: true };
  } catch (error) {
    console.error("[UPDATE_PROJECT_ERROR]", error);
    return { error: "Failed to update project in database." };
  }
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  if (!isValidObjectId(id)) {
    return { error: "Invalid project ID." };
  }

  await connectToDatabase();
  const project = await ProjectModel.findById(id);
  if (!project) {
    return { error: "Project not found." };
  }
  if (legacyProjects.some((legacy) => legacy.slug === project.slug)) return { error: "This series shares a legacy slug and cannot be deleted until ownership is resolved." };

  try {
    const projObjId = new mongoose.Types.ObjectId(id);
    await PhotoModel.updateMany({ projectId: projObjId }, { $set: { projectId: null } });

    await ProjectModel.deleteOne({ _id: id });

    revalidatePath("/admin/projects");
    revalidatePath("/admin");
    revalidatePath("/work");
    revalidatePath(`/work/${project.slug}`);
    revalidatePath("/");
    revalidatePath("/photo/[slug]", "page");

    return { success: true };
  } catch (error) {
    console.error("[DELETE_PROJECT_ERROR]", error);
    return { error: "Failed to delete project from database." };
  }
}

