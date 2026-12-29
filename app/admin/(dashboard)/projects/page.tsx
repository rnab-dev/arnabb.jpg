import React from "react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import ProjectModel from "../../../../lib/db/models/Project";

export const metadata = {
  title: "Projects — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function AdminProjectsPage() {
  await requireAdmin();
  await connectToDatabase();

  const projects = await ProjectModel.find()
    .populate("primary", "src title")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="editorial-section-view">
      <header className="studio-masthead">
        <div className="studio-masthead-main">
          <div className="studio-masthead-eyebrow">
            CURATED BODIES OF WORK
          </div>
          <h1 className="studio-masthead-title">Series</h1>
          <p className="studio-masthead-subtitle">
            Editorial photo collections, exhibitions, and curated narrative archives.
          </p>
        </div>
        <div className="studio-masthead-badge">
          <span className="studio-status-pill">{projects.length} PROJECTS RECORDED</span>
        </div>
      </header>

      {/* Toolbar with Create Action */}
      <div className="photos-toolbar">
        <div className="photos-meta-bar" style={{ padding: 0 }}>
          <span>Showing {projects.length} curated projects</span>
        </div>

        <Link href="/admin/projects/new" className="photos-add-btn">
          <span>+</span>
          <span>Curate New Project</span>
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="photos-empty-state">
          <span className="empty-icon" aria-hidden="true">📁</span>
          <h3 className="empty-title">No Projects Curated Yet</h3>
          <p className="empty-desc">
            Organize photographs into an exhibition, portfolio series, or cohesive body of work.
          </p>
          <Link href="/admin/projects/new" className="photos-add-btn" style={{ display: "inline-flex" }}>
            + Curate First Project
          </Link>
        </div>
      ) : (
        <div className="editorial-table-wrap">
          <table className="editorial-table">
            <thead>
              <tr>
                <th style={{ width: "80px" }}>Cover</th>
                <th>Title &amp; Slug</th>
                <th>Theme &amp; Year</th>
                <th>Composition</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((proj: any) => {
                const primaryPhoto = proj.primary as any;
                const photoCount = 1 + (Array.isArray(proj.secondaries) ? proj.secondaries.length : 0);
                const blockCount = Array.isArray(proj.storyBlocks) ? proj.storyBlocks.length : 0;
                return (
                  <tr key={proj._id.toString()}>
                    <td>
                      <div className="photo-thumb-wrap">
                        {primaryPhoto?.src ? (
                          <Image
                            src={primaryPhoto.src}
                            alt={proj.title || "Project cover"}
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
                        {proj.editorialDraft?.title || proj.title || proj.label}
                      </div>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>
                        {proj.slug}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-muted)" }}>
                        <span>Theme: {proj.theme || "ivory"}</span>
                        <span> • </span>
                        <span>{proj.year || "—"}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-muted)" }}>
                        {photoCount} photos • {blockCount} blocks
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${(proj.status || "DRAFT").toLowerCase()}`}>
                        ● {proj.status || "DRAFT"}{proj.editorialDraft ? ` · saved draft r${proj.revision}` : ""}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <Link
                          href={`/admin/projects/${proj._id}`}
                          className="photo-edit-link"
                        >
                          Edit
                        </Link>
                        {proj.status === "PUBLISHED" && (
                          <Link
                            href={`/work/${proj.slug}`}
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
