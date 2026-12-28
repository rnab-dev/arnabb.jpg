import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import JournalEntryModel from "../../../../../lib/db/models/JournalEntry";
import PhotoModel from "../../../../../lib/db/models/Photo";
import TrailModel from "../../../../../lib/db/models/Trail";
import JournalEditorClient from "../JournalEditorClient";
import mongoose from "mongoose";

export const metadata = {
  title: "Edit Journal Story — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function EditJournalPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const [entry, trails] = await Promise.all([
    JournalEntryModel.findById(id).populate("coverImage").populate("relatedPhotoIds").lean(),
    TrailModel.find().select("name slug").lean(),
  ]);

  if (!entry) {
    notFound();
  }

  const serializedEntry = {
    ...entry,
    _id: entry._id.toString(),
    date: entry.date ? entry.date.toISOString() : null,
    relatedTrailId: entry.relatedTrailId ? entry.relatedTrailId.toString() : "",
    coverImage: entry.coverImage ? (entry.coverImage as any)._id.toString() : null,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
    publishedAt: entry.publishedAt ? entry.publishedAt.toISOString() : null,
  };

  const cover = entry.coverImage as any;
  const serializedCover = cover
    ? {
        _id: cover._id.toString(),
        slug: cover.slug,
        src: cover.src,
        title: cover.title || cover.filename,
        alt: cover.alt || cover.title,
        orientation: cover.orientation || "landscape",
      }
    : null;

  const serializedRelated = Array.isArray(entry.relatedPhotoIds)
    ? entry.relatedPhotoIds.map((p: any) => ({
        _id: p._id.toString(),
        slug: p.slug,
        src: p.src,
        title: p.title || p.filename,
        alt: p.alt || p.title,
        orientation: p.orientation || "landscape",
      }))
    : [];

  const serializedTrails = trails.map((t) => ({
    _id: t._id.toString(),
    name: t.name,
    slug: t.slug,
  }));

  return (
    <JournalEditorClient
      initialEntry={serializedEntry}
      initialCoverPhoto={serializedCover}
      initialRelatedPhotos={serializedRelated}
      trails={serializedTrails}
    />
  );
}

