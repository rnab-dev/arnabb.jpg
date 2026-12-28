import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import PhotoModel from "../../../../../lib/db/models/Photo";
import PhotoEditorClient from "../PhotoEditorClient";
import { getPhotoReferencesAction } from "../actions";
import mongoose from "mongoose";

export const metadata = {
  title: "Edit Photograph — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function EditPhotoPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const photo = await PhotoModel.findById(id).lean();

  if (!photo) {
    notFound();
  }

  const references = await getPhotoReferencesAction(id);

  const serializedPhoto = {
    ...photo,
    _id: photo._id.toString(),
    projectId: photo.projectId ? photo.projectId.toString() : "",
    trailId: photo.trailId ? photo.trailId.toString() : "",
    createdAt: photo.createdAt.toISOString(),
    updatedAt: photo.updatedAt.toISOString(),
    publishedAt: photo.publishedAt ? photo.publishedAt.toISOString() : null,
  };

  return <PhotoEditorClient initialPhoto={serializedPhoto} initialReferences={references} />;
}
