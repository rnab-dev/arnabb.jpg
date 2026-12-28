import React from "react";
import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "../../../lib/auth/session";
import { connectToDatabase } from "../../../lib/db/mongoose";
import PhotoModel from "../../../lib/db/models/Photo";
import ProjectModel from "../../../lib/db/models/Project";
import TrailModel from "../../../lib/db/models/Trail";
import JournalEntryModel from "../../../lib/db/models/JournalEntry";

export const metadata = {
  title: "Editorial Studio Dashboard — Trails of Light",
  robots: "noindex, nofollow",
};

interface StatCounts {
  total: number;
  published: number;
  draft: number;
}

interface RecentItem {
  id: string;
  title: string;
  type: "PHOTO" | "PROJECT" | "TRAIL" | "JOURNAL";
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  updatedAt: Date;
  thumbnailSrc?: string | null;
  href: string;
  actionLabel: string;
}

interface ReadinessMetric {
  title: string;
  count: number;
  description: string;
  href: string;
  severity: "attention" | "neutral" | "success";
}

export default async function AdminDashboardPage() {
  await requireAdmin();

  let dbError: string | null = null;
  let stats = {
    photos: { total: 0, published: 0, draft: 0 } as StatCounts,
    projects: { total: 0, published: 0, draft: 0 } as StatCounts,
    trails: { total: 0, published: 0, draft: 0 } as StatCounts,
    journal: { total: 0, published: 0, draft: 0 } as StatCounts,
  };

  let recentItems: RecentItem[] = [];
  let readinessItems: ReadinessMetric[] = [];

  try {
    await connectToDatabase();

    // 1. Content Counts across 4 models
    const [
      photoTotal, photoPublished, photoDraft,
      projectTotal, projectPublished, projectDraft,
      trailTotal, trailPublished, trailDraft,
      journalTotal, journalPublished, journalDraft,
    ] = await Promise.all([
      PhotoModel.countDocuments(),
      PhotoModel.countDocuments({ status: "PUBLISHED" }),
      PhotoModel.countDocuments({ status: "DRAFT" }),

      ProjectModel.countDocuments(),
      ProjectModel.countDocuments({ status: "PUBLISHED" }),
      ProjectModel.countDocuments({ status: "DRAFT" }),

      TrailModel.countDocuments(),
      TrailModel.countDocuments({ status: "PUBLISHED" }),
      TrailModel.countDocuments({ status: "DRAFT" }),

      JournalEntryModel.countDocuments(),
      JournalEntryModel.countDocuments({ status: "PUBLISHED" }),
      JournalEntryModel.countDocuments({ status: "DRAFT" }),
    ]);

    stats = {
      photos: { total: photoTotal, published: photoPublished, draft: photoDraft },
      projects: { total: projectTotal, published: projectPublished, draft: projectDraft },
      trails: { total: trailTotal, published: trailPublished, draft: trailDraft },
      journal: { total: journalTotal, published: journalPublished, draft: journalDraft },
    };

    // 2. Fetch Recent Content across models
    const [recentPhotos, recentProjects, recentTrails, recentJournal] = await Promise.all([
      PhotoModel.find().sort({ updatedAt: -1 }).limit(6).lean(),
      ProjectModel.find().populate("primary", "src title").sort({ updatedAt: -1 }).limit(4).lean(),
      TrailModel.find().populate("photoIds", "src title").sort({ updatedAt: -1 }).limit(4).lean(),
      JournalEntryModel.find().populate("coverImage", "src title").sort({ updatedAt: -1 }).limit(4).lean(),
    ]);

    // Format unified recent items list
    const combined: RecentItem[] = [];

    recentPhotos.forEach((p: any) => {
      combined.push({
        id: p._id.toString(),
        title: p.title || p.filename || "Untitled Photo",
        type: "PHOTO",
        status: p.status || "DRAFT",
        updatedAt: new Date(p.updatedAt || p.createdAt),
        thumbnailSrc: p.src || null,
        href: `/admin/photos/${p._id}`,
        actionLabel: "Edit Photo",
      });
    });

    recentProjects.forEach((p: any) => {
      const primaryPhoto = p.primary as any;
      combined.push({
        id: p._id.toString(),
        title: p.title || p.label || "Untitled Project",
        type: "PROJECT",
        status: p.status || "DRAFT",
        updatedAt: new Date(p.updatedAt || p.createdAt),
        thumbnailSrc: primaryPhoto?.src || null,
        href: `/admin/projects/${p._id}`,
        actionLabel: "Edit Project",
      });
    });

    recentTrails.forEach((t: any) => {
      const firstPhoto = Array.isArray(t.photoIds) && t.photoIds.length > 0 ? (t.photoIds[0] as any) : null;
      combined.push({
        id: t._id.toString(),
        title: t.name || "Untitled Trail",
        type: "TRAIL",
        status: t.status || "DRAFT",
        updatedAt: new Date(t.updatedAt || t.createdAt),
        thumbnailSrc: firstPhoto?.src || null,
        href: `/admin/trails/${t._id}`,
        actionLabel: "Edit Trail",
      });
    });

    recentJournal.forEach((j: any) => {
      const cover = j.coverImage as any;
      combined.push({
        id: j._id.toString(),
        title: j.title || "Untitled Journal Entry",
        type: "JOURNAL",
        status: j.status || "DRAFT",
        updatedAt: new Date(j.updatedAt || j.createdAt),
        thumbnailSrc: cover?.src || null,
        href: `/admin/journal/${j._id}`,
        actionLabel: "Edit Story",
      });
    });

    // Sort combined by most recently updated
    combined.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    recentItems = combined.slice(0, 8);

    // 3. Editorial Readiness Checks
    const [standalonePhotosCount, missingCoverJournalCount, emptyTrailsCount] = await Promise.all([
      PhotoModel.countDocuments({ projectId: null, trailId: null, status: "PUBLISHED" }),
      JournalEntryModel.countDocuments({ coverImage: null }),
      TrailModel.countDocuments({ $or: [{ photoIds: { $exists: false } }, { photoIds: { $size: 0 } }] }),
    ]);

    const totalDrafts = photoDraft + projectDraft + trailDraft + journalDraft;

    if (totalDrafts > 0) {
      readinessItems.push({
        title: "Drafts Awaiting Publication",
        count: totalDrafts,
        description: `${photoDraft} photo(s), ${projectDraft} project(s), ${trailDraft} trail(s), ${journalDraft} journal story in draft state.`,
        href: "/admin/photos?status=DRAFT",
        severity: "attention",
      });
    }

    if (missingCoverJournalCount > 0) {
      readinessItems.push({
        title: "Stories Missing Cover Photo",
        count: missingCoverJournalCount,
        description: "Journal entries currently without an assigned hero/cover photograph.",
        href: "/admin/journal",
        severity: "attention",
      });
    }

    if (emptyTrailsCount > 0) {
      readinessItems.push({
        title: "Trails Lacking Photo Sequence",
        count: emptyTrailsCount,
        description: "Documented trails without attached photographic records.",
        href: "/admin/trails",
        severity: "neutral",
      });
    }

    if (standalonePhotosCount > 0) {
      readinessItems.push({
        title: "Standalone Archive Photos",
        count: standalonePhotosCount,
        description: "Published photographs not currently linked to any project or trail.",
        href: "/admin/photos",
        severity: "neutral",
      });
    }

    if (readinessItems.length === 0) {
      readinessItems.push({
        title: "Curatorial Readiness Complete",
        count: 0,
        description: "All content items have active cover imagery and sequence links.",
        href: "/admin/photos",
        severity: "success",
      });
    }

  } catch (error: any) {
    console.error("[ADMIN_DASHBOARD_DB_ERROR]", error);
    dbError = error?.message || "Failed to communicate with database cluster.";
  }

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="studio-dashboard">
      {/* A. Dashboard Header */}
      <section className="studio-masthead">
        <div className="studio-masthead-main">
          <div className="studio-masthead-eyebrow">
            EDITORIAL STUDIO
          </div>
          <h1 className="studio-masthead-title">Editorial Studio</h1>
          <p className="studio-masthead-subtitle">
            Your photographs, journeys, and stories in one place.
          </p>
        </div>
        <div className="studio-masthead-badge">
          <span className="studio-status-pill">CURATORIAL WORKSPACE</span>
          <span className="studio-timestamp">{currentDate}</span>
        </div>
      </section>

      {/* Database Error Banner if any */}
      {dbError && (
        <div style={{
          padding: "16px 20px",
          backgroundColor: "rgba(255, 77, 79, 0.1)",
          border: "1px solid rgba(255, 77, 79, 0.3)",
          color: "#ff7875",
          fontFamily: "var(--admin-font-mono)",
          fontSize: "12px",
          marginBottom: "32px",
          borderRadius: "2px",
        }}>
          <strong>DATABASE STATUS:</strong> {dbError}. Metrics will refresh when connection resumes.
        </div>
      )}

      {/* B. Live Content Statistics */}
      <section className="studio-stats-section" aria-labelledby="stats-heading">
        <div className="studio-section-header">
          <h2 id="stats-heading" className="studio-section-title">Archive Statistics</h2>
          <span className="studio-section-meta">LIVE DATABASE COUNTS</span>
        </div>

        <div className="studio-stats-grid">
          {/* Photos Stat */}
          <Link href="/admin/photos" className="studio-stat-card">
            <div className="studio-stat-header">
              <span className="studio-stat-label">Photographs</span>
              <span className="studio-stat-arrow" aria-hidden="true">→</span>
            </div>
            <div className="studio-stat-number">{stats.photos.total}</div>
            <div className="studio-stat-breakdown">
              <span className="breakdown-item published">
                <span className="breakdown-dot" />
                {stats.photos.published} published
              </span>
              <span className="breakdown-item">
                <span className="breakdown-dot" />
                {stats.photos.draft} draft
              </span>
            </div>
          </Link>

          {/* Projects Stat */}
          <Link href="/admin/projects" className="studio-stat-card">
            <div className="studio-stat-header">
              <span className="studio-stat-label">Projects</span>
              <span className="studio-stat-arrow" aria-hidden="true">→</span>
            </div>
            <div className="studio-stat-number">{stats.projects.total}</div>
            <div className="studio-stat-breakdown">
              <span className="breakdown-item published">
                <span className="breakdown-dot" />
                {stats.projects.published} published
              </span>
              <span className="breakdown-item">
                <span className="breakdown-dot" />
                {stats.projects.draft} draft
              </span>
            </div>
          </Link>

          {/* Trails Stat */}
          <Link href="/admin/trails" className="studio-stat-card">
            <div className="studio-stat-header">
              <span className="studio-stat-label">Trails</span>
              <span className="studio-stat-arrow" aria-hidden="true">→</span>
            </div>
            <div className="studio-stat-number">{stats.trails.total}</div>
            <div className="studio-stat-breakdown">
              <span className="breakdown-item published">
                <span className="breakdown-dot" />
                {stats.trails.published} published
              </span>
              <span className="breakdown-item">
                <span className="breakdown-dot" />
                {stats.trails.draft} draft
              </span>
            </div>
          </Link>

          {/* Journal Stat */}
          <Link href="/admin/journal" className="studio-stat-card">
            <div className="studio-stat-header">
              <span className="studio-stat-label">Journal Stories</span>
              <span className="studio-stat-arrow" aria-hidden="true">→</span>
            </div>
            <div className="studio-stat-number">{stats.journal.total}</div>
            <div className="studio-stat-breakdown">
              <span className="breakdown-item published">
                <span className="breakdown-dot" />
                {stats.journal.published} published
              </span>
              <span className="breakdown-item">
                <span className="breakdown-dot" />
                {stats.journal.draft} draft
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* C. Quick Actions */}
      <section className="studio-actions-section" aria-labelledby="actions-heading">
        <div className="studio-section-header">
          <h2 id="actions-heading" className="studio-section-title">Quick Actions</h2>
          <span className="studio-section-meta">CURATORIAL COMMANDS</span>
        </div>

        <div className="studio-actions-grid">
          {/* Add Photograph */}
          <Link href="/admin/photos/new" className="studio-action-button primary">
            <div className="action-top">
              <span className="action-icon">+</span>
              <span className="action-phase-badge" style={{ backgroundColor: "#111", color: "#F1EFE8" }}>ACTIVE</span>
            </div>
            <div>
              <h3 className="action-title">Add Photograph</h3>
              <p className="action-subtitle">Upload high-res asset to Cloudinary</p>
            </div>
          </Link>

          {/* Curate Project */}
          <Link href="/admin/projects/new" className="studio-action-button secondary">
            <div className="action-top">
              <span className="action-icon">◫</span>
              <span className="action-phase-badge" style={{ color: "#D2AF42", borderColor: "rgba(210,175,66,0.3)" }}>CREATE</span>
            </div>
            <div>
              <h3 className="action-title">Curate Project</h3>
              <p className="action-subtitle">Compose layout & story blocks</p>
            </div>
          </Link>

          {/* Start a Trail */}
          <Link href="/admin/trails/new" className="studio-action-button secondary">
            <div className="action-top">
              <span className="action-icon">⟁</span>
              <span className="action-phase-badge" style={{ color: "#D2AF42", borderColor: "rgba(210,175,66,0.3)" }}>CREATE</span>
            </div>
            <div>
              <h3 className="action-title">Start a Trail</h3>
              <p className="action-subtitle">Sequence visual field journey</p>
            </div>
          </Link>

          {/* Write Journal Entry */}
          <Link href="/admin/journal/new" className="studio-action-button secondary">
            <div className="action-top">
              <span className="action-icon">✎</span>
              <span className="action-phase-badge" style={{ color: "#D2AF42", borderColor: "rgba(210,175,66,0.3)" }}>CREATE</span>
            </div>
            <div>
              <h3 className="action-title">Write Journal Entry</h3>
              <p className="action-subtitle">Author photographic essay & reflections</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Two-Column Content Layout: D. Recent Content + E. Editorial Readiness */}
      <div className="studio-content-layout">
        {/* D. Recent Content Feed */}
        <section className="studio-feed-container" aria-labelledby="feed-heading">
          <div className="feed-header">
            <h2 id="feed-heading" className="feed-title">Recent Activity</h2>
            <span className="feed-count">{recentItems.length} records</span>
          </div>

          {recentItems.length === 0 ? (
            <div className="feed-empty">
              <p className="feed-empty-title">Archive is Empty</p>
              <p className="feed-empty-desc">
                No recent photographs, projects, trails, or stories found in the database.
              </p>
              <Link href="/admin/photos/new" className="feed-action-link">
                + Upload First Photograph
              </Link>
            </div>
          ) : (
            <div className="feed-list">
              {recentItems.map((item) => (
                <div key={`${item.type}-${item.id}`} className="feed-row">
                  {/* Thumbnail */}
                  <div className="feed-thumbnail">
                    {item.thumbnailSrc ? (
                      <Image
                        src={item.thumbnailSrc}
                        alt={item.title}
                        fill
                        sizes="48px"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <span className="feed-placeholder-icon" aria-hidden="true">
                        {item.type === "PHOTO" ? "📷" : item.type === "PROJECT" ? "📁" : item.type === "TRAIL" ? "🗺️" : "✍️"}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="feed-info">
                    <div className="feed-type-and-title">
                      <span className="feed-type-badge">{item.type}</span>
                      <span className="feed-item-title" title={item.title}>
                        {item.title}
                      </span>
                    </div>
                    <div className="feed-meta">
                      <span className={`feed-status ${item.status.toLowerCase()}`}>
                        ● {item.status}
                      </span>
                      <span>•</span>
                      <span>{item.updatedAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="feed-actions">
                    <Link href={item.href} className="feed-action-link">
                      {item.actionLabel}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* E. Editorial Readiness */}
        <section className="readiness-container" aria-labelledby="readiness-heading">
          <div className="readiness-header">
            <h2 id="readiness-heading" className="readiness-title">Editorial Readiness</h2>
            <p className="readiness-subtitle">Curatorial checks & publication signals</p>
          </div>

          <div className="readiness-list">
            {readinessItems.map((metric, index) => (
              <Link key={index} href={metric.href} className="readiness-card">
                <span className={`readiness-indicator ${metric.severity}`} aria-hidden="true" />
                <div className="readiness-body">
                  <div className="readiness-card-top">
                    <span className="readiness-card-title">{metric.title}</span>
                    {metric.count > 0 && (
                      <span className="readiness-card-count">{metric.count}</span>
                    )}
                  </div>
                  <p className="readiness-card-desc">{metric.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
