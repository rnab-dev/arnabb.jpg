import React from "react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import TrailModel from "../../../../lib/db/models/Trail";

export const metadata = {
  title: "Trails — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function AdminTrailsPage() {
  await requireAdmin();
  await connectToDatabase();

  const trails = await TrailModel.find()
    .populate("photoIds", "src title")
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return (
    <div className="editorial-section-view">
      <header className="studio-masthead">
        <div className="studio-masthead-main">
          <div className="studio-masthead-eyebrow">
            PHOTOGRAPHIC JOURNEYS
          </div>
          <h1 className="studio-masthead-title">Trails</h1>
          <p className="studio-masthead-subtitle">
            Field journals, travel dispatches, locations, and sequential photo records.
          </p>
        </div>
        <div className="studio-masthead-badge">
          <span className="studio-status-pill">{trails.length} TRAILS RECORDED</span>
        </div>
      </header>

      {/* Toolbar with Create Action */}
      <div className="photos-toolbar">
        <div className="photos-meta-bar" style={{ padding: 0 }}>
          <span>Showing {trails.length} photographic trails</span>
        </div>

        <Link href="/admin/trails/new" className="photos-add-btn">
          <span>+</span>
          <span>Start New Trail</span>
        </Link>
      </div>

      {trails.length === 0 ? (
        <div className="photos-empty-state">
          <span className="empty-icon" aria-hidden="true">🗺️</span>
          <h3 className="empty-title">No Trails Created Yet</h3>
          <p className="empty-desc">
            Document your first photographic journey, sequence, and field reflections.
          </p>
          <Link href="/admin/trails/new" className="photos-add-btn" style={{ display: "inline-flex" }}>
            + Create First Trail
          </Link>
        </div>
      ) : (
        <div className="editorial-table-wrap">
          <table className="editorial-table">
            <thead>
              <tr>
                <th style={{ width: "80px" }}>Lead Asset</th>
                <th>Trail Name &amp; Slug</th>
                <th>Location</th>
                <th>Photos</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trails.map((trail: any) => {
                const photos = Array.isArray(trail.photoIds) ? trail.photoIds : [];
                const firstPhoto = photos.length > 0 ? (photos[0] as any) : null;
                return (
                  <tr key={trail._id.toString()}>
                    <td>
                      <div className="photo-thumb-wrap">
                        {firstPhoto?.src ? (
                          <Image
                            src={firstPhoto.src}
                            alt={trail.name || "Trail asset"}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="64px"
                          />
                        ) : (
                          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#555", fontSize: "11px" }}>
                            None
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: "var(--admin-text)", marginBottom: "4px" }}>
                        {trail.editorialDraft?.name || trail.name}
                      </div>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>
                        {trail.slug}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-muted)" }}>
                        <span>{trail.location || "Unspecified"}</span>
                        {trail.country && <span>, {trail.country}</span>}
                        {trail.days && <span> • {trail.days} days</span>}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-muted)" }}>
                        {photos.length} photos
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${(trail.status || "DRAFT").toLowerCase()}`}>
                        ● {trail.status || "DRAFT"}{trail.editorialDraft ? ` · saved draft r${trail.revision}` : ""}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <Link
                          href={`/admin/trails/${trail._id}`}
                          className="photo-edit-link"
                        >
                          Edit
                        </Link>
                        {trail.status === "PUBLISHED" && (
                          <Link
                            href={`/trails/${trail.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="photo-edit-link"
                            style={{ color: "var(--admin-text-muted)" }}
                          >
                            Live ↗
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
