import React from "react";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import PhotoModel from "../../../../lib/db/models/Photo";
import PhotosClient from "./PhotosClient";

export const metadata = {
  title: "Photographs — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function AdminPhotosPage() {
  await requireAdmin();
  await connectToDatabase();

  const photos = await PhotoModel.find().sort({ createdAt: -1 }).lean();

  // Serialize ObjectIds and Dates for client
  const serializedPhotos = photos.map((p) => ({
    _id: p._id.toString(),
    slug: p.slug,
    filename: p.filename,
    src: p.src,
    title: p.title || "Untitled",
    category: Array.isArray(p.category) ? p.category : [],
    year: p.year || "",
    status: (p.status || "DRAFT") as "DRAFT" | "PUBLISHED" | "ARCHIVED",
    featured: Boolean(p.featured),
    updatedAt: p.updatedAt ? p.updatedAt.toISOString() : null,
  }));

  return (
    <div className="editorial-section-view">
      <header className="studio-masthead">
        <div className="studio-masthead-main">
          <div className="studio-masthead-eyebrow">
            ARCHIVE REPOSITORY
          </div>
          <h1 className="studio-masthead-title">Photographs</h1>
          <p className="studio-masthead-subtitle">
            Curate, organize, and inspect portfolio images in the high-resolution archive.
          </p>
        </div>
        <div className="studio-masthead-badge">
          <span className="studio-status-pill">{serializedPhotos.length} ASSETS TOTAL</span>
        </div>
      </header>

      <PhotosClient initialPhotos={serializedPhotos} />
    </div>
  );
}
