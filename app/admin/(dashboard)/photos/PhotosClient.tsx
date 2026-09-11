"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function PhotosClient({ initialPhotos }: { initialPhotos: any[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredPhotos = initialPhotos.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      p.filename.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2rem" }}>
        <div style={{ display: "flex", gap: "1rem" }}>
          <input
            type="text"
            placeholder="Search by title, slug, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "0.5rem", border: "1px solid #e5e5e5", width: "250px" }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "0.5rem", border: "1px solid #e5e5e5" }}
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <Link href="/admin/photos/new" style={{ padding: "0.5rem 1rem", backgroundColor: "#1a1a1a", color: "#fff", textDecoration: "none", fontSize: "14px" }}>
          + Add Photo
        </Link>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #1a1a1a", textAlign: "left" }}>
            <th style={{ padding: "1rem" }}>Thumbnail</th>
            <th style={{ padding: "1rem" }}>Details</th>
            <th style={{ padding: "1rem" }}>Status</th>
            <th style={{ padding: "1rem" }}>Updated</th>
            <th style={{ padding: "1rem", textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredPhotos.map((photo) => (
            <tr key={photo._id} style={{ borderBottom: "1px solid #e5e5e5" }}>
              <td style={{ padding: "1rem" }}>
                <div style={{ position: "relative", width: "80px", height: "80px", backgroundColor: "#f5f5f5" }}>
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="80px"
                  />
                </div>
              </td>
              <td style={{ padding: "1rem" }}>
                <div style={{ fontWeight: 500, marginBottom: "4px" }}>{photo.title}</div>
                <div style={{ fontSize: "12px", color: "#737373", fontFamily: "monospace" }}>{photo.slug}</div>
                <div style={{ fontSize: "12px", color: "#737373" }}>
                  {photo.year} • {photo.category.join(", ")} {photo.featured && "★"}
                </div>
              </td>
              <td style={{ padding: "1rem" }}>
                <span style={{ 
                  fontSize: "11px", 
                  padding: "4px 8px", 
                  backgroundColor: photo.status === "PUBLISHED" ? "#e6f4ea" : "#f1f3f4",
                  color: photo.status === "PUBLISHED" ? "#1e8e3e" : "#5f6368",
                  borderRadius: "4px"
                }}>
                  {photo.status}
                </span>
              </td>
              <td style={{ padding: "1rem", color: "#737373", fontSize: "12px" }}>
                {photo.updatedAt ? new Date(photo.updatedAt).toLocaleDateString() : "N/A"}
              </td>
              <td style={{ padding: "1rem", textAlign: "right" }}>
                <Link href={`/admin/photos/${photo._id}`} style={{ textDecoration: "underline", color: "#1a1a1a" }}>
                  Edit
                </Link>
              </td>
            </tr>
          ))}
          {filteredPhotos.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: "2rem", textAlign: "center", color: "#737373" }}>
                No photos found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
