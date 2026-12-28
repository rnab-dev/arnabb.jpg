import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import TrailModel from "../../../../../lib/db/models/Trail";
import PhotoModel from "../../../../../lib/db/models/Photo";
import TrailEditorClient from "../TrailEditorClient";
import mongoose from "mongoose";

export const metadata = {
  title: "Edit Trail — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function EditTrailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const trail = await TrailModel.findById(id).populate("photoIds").lean();

  if (!trail) {
    notFound();
  }

  const serializedTrail = {
    ...trail,
    _id: trail._id.toString(),
    date: trail.date ? trail.date.toISOString() : null,
    createdAt: trail.createdAt.toISOString(),
    updatedAt: trail.updatedAt.toISOString(),
    publishedAt: trail.publishedAt ? trail.publishedAt.toISOString() : null,
  };

  const serializedPhotos = Array.isArray(trail.photoIds)
    ? trail.photoIds.map((p: any) => ({
        _id: p._id.toString(),
        slug: p.slug,
        src: p.src,
        title: p.title || p.filename,
        alt: p.alt || p.title,
        orientation: p.orientation || "landscape",
        category: p.category || [],
        year: p.year || "",
      }))
    : [];

  return (
    <TrailEditorClient
      initialTrail={serializedTrail}
      initialPhotos={serializedPhotos}
    />
  );
}

