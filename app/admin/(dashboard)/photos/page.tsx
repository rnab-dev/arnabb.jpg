import React from "react";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import PhotoModel from "../../../../lib/db/models/Photo";
import PhotosClient from "./PhotosClient";

export const metadata = {
  title: "Manage Photos - Admin",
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
    title: p.title,
    category: p.category,
    year: p.year,
    status: p.status,
    featured: p.featured,
    updatedAt: p.updatedAt ? p.updatedAt.toISOString() : null,
  }));

  return (
    <div>
      <h1 className="admin-dashboard-title">Photos</h1>
      <p className="admin-dashboard-subtitle">Manage portfolio images</p>
      
      <PhotosClient initialPhotos={serializedPhotos} />
    </div>
  );
}
