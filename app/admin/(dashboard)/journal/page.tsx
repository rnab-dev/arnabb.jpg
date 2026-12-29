import React from "react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import JournalEntryModel from "../../../../lib/db/models/JournalEntry";

export const metadata = {
  title: "Journal — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function AdminJournalPage() {
  await requireAdmin();
  await connectToDatabase();

  const entries = await JournalEntryModel.find()
    .populate("coverImage", "src title")
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return (
    <div className="editorial-section-view">
      <header className="studio-masthead">
        <div className="studio-masthead-main">
          <div className="studio-masthead-eyebrow">
            EDITORIAL DISPATCHES
          </div>
          <h1 className="studio-masthead-title">Journal</h1>
          <p className="studio-masthead-subtitle">
            Longform essays, stories behind the photographs, reflections, and field notes.
          </p>
        </div>
        <div className="studio-masthead-badge">
          <span className="studio-status-pill">{entries.length} STORIES RECORDED</span>
        </div>
      </header>

      {/* Toolbar with Write Action */}
      <div className="photos-toolbar">
        <div className="photos-meta-bar" style={{ padding: 0 }}>
          <span>Showing {entries.length} journal stories</span>
        </div>

        <Link href="/admin/journal/new" className="photos-add-btn">
          <span>+</span>
          <span>Write Journal Story</span>
        </Link>
      </div>

      {entries.length === 0 ? (
        <div className="photos-empty-state">
          <span className="empty-icon" aria-hidden="true">✍️</span>
          <h3 className="empty-title">No Journal Stories Found</h3>
          <p className="empty-desc">
            Write your first photographic essay, reflection, or story behind the journeys.
          </p>
          <Link href="/admin/journal/new" className="photos-add-btn" style={{ display: "inline-flex" }}>
            + Write First Story
          </Link>
        </div>
      ) : (
        <div className="editorial-table-wrap">
          <table className="editorial-table">
            <thead>
              <tr>
                <th style={{ width: "80px" }}>Cover</th>
                <th>Title &amp; Slug</th>
                <th>Tags &amp; Date</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry: any) => {
                const cover = entry.coverImage as any;
                return (
                  <tr key={entry._id.toString()}>
                    <td>
                      <div className="photo-thumb-wrap">
                        {cover?.src ? (
                          <Image
                            src={cover.src}
                            alt={entry.title || "Story cover"}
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
                        {entry.editorialDraft?.title || entry.title}
                      </div>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>
                        {entry.slug}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-muted)" }}>
                        <span>
                          {entry.date
                            ? new Date(entry.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                            : "—"}
                        </span>
                        {Array.isArray(entry.tags) && entry.tags.length > 0 && (
                          <span> • {entry.tags.slice(0, 2).join(", ")}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${(entry.status || "DRAFT").toLowerCase()}`}>
                        ● {entry.status || "DRAFT"}{entry.editorialDraft ? ` · saved draft r${entry.revision}` : ""}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <Link
                          href={`/admin/journal/${entry._id}`}
                          className="photo-edit-link"
                        >
                          Edit
                        </Link>
                        {entry.status === "PUBLISHED" && (
                          <Link
                            href={`/journal/${entry.slug}`}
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
