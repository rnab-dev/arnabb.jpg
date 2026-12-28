import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import ProjectModel from "../../../../../lib/db/models/Project";
import PhotoModel from "../../../../../lib/db/models/Photo";
import ProjectEditorClient from "../ProjectEditorClient";
import mongoose from "mongoose";

export const metadata = {
  title: "Edit Project — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const project = await ProjectModel.findById(id)
    .populate("primary")
    .populate("secondaries")
    .lean();

  if (!project) {
    notFound();
  }

  const serializedProject = {
    ...project,
    _id: project._id.toString(),
    primary: project.primary ? (project.primary as any)._id.toString() : null,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    publishedAt: project.publishedAt ? project.publishedAt.toISOString() : null,
  };

  const primary = project.primary as any;
  const serializedPrimary = primary
    ? {
        _id: primary._id.toString(),
        slug: primary.slug,
        src: primary.src,
        title: primary.title || primary.filename,
        alt: primary.alt || primary.title,
        orientation: primary.orientation || "landscape",
      }
    : null;

  const serializedSecondaries = Array.isArray(project.secondaries)
    ? project.secondaries.map((s: any) => ({
        _id: s._id.toString(),
        slug: s.slug,
        src: s.src,
        title: s.title || s.filename,
        alt: s.alt || s.title,
        orientation: s.orientation || "landscape",
      }))
    : [];

  return (
    <ProjectEditorClient
      initialProject={serializedProject}
      initialPrimaryPhoto={serializedPrimary}
      initialSecondaryPhotos={serializedSecondaries}
    />
  );
}

