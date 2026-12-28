"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { bulkUpdatePhotoStatusAction } from "./actions";
import "./photos.css";

interface PhotoItem {
  _id: string;
  slug: string;
  filename: string;
  src: string;
  title: string;
  category: string[];
  year: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  updatedAt: string | null;
}

interface PhotosClientProps {
  initialPhotos: PhotoItem[];
}

export default function PhotosClient({ initialPhotos }: PhotosClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Filter photos based on search and status
  const filteredPhotos = useMemo(() => {
    const q = search.toLowerCase().trim();
    return initialPhotos.filter((p) => {
      const matchesSearch =
        !q ||
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.slug && p.slug.toLowerCase().includes(q)) ||
        (p.filename && p.filename.toLowerCase().includes(q)) ||
        (p.category && p.category.some((c) => c.toLowerCase().includes(q)));

      const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [initialPhotos, search, statusFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  // Toggle selection for a single photo
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all currently filtered photos
  const toggleSelectAll = () => {
    const allFilteredIds = filteredPhotos.map((p) => p._id);
    const allSelected = allFilteredIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  // Execute bulk status change
  const handleBulkStatusChange = (status: "PUBLISHED" | "DRAFT" | "ARCHIVED") => {
    if (selectedIds.length === 0) return;

    setStatusMessage(null);
    startTransition(async () => {
      const res = await bulkUpdatePhotoStatusAction(selectedIds, status);
      if (res?.error) {
        setStatusMessage(`Error: ${res.error}`);
      } else {
        setStatusMessage(
          `Successfully updated ${res.count || selectedIds.length} photograph(s) to ${status}.`
        );
        setSelectedIds([]);
        router.refresh();
      }
    });
  };

  const isAllFilteredSelected =
    filteredPhotos.length > 0 &&
    filteredPhotos.every((p) => selectedIds.includes(p._id));

  return (
    <div className="photos-manager">
      {/* Status Notification Banner */}
      {statusMessage && (
        <div
          style={{
            padding: "12px 16px",
            backgroundColor: statusMessage.startsWith("Error")
              ? "rgba(255, 77, 79, 0.1)"
              : "rgba(210, 175, 66, 0.12)",
            border: `1px solid ${
              statusMessage.startsWith("Error")
                ? "rgba(255, 77, 79, 0.3)"
                : "rgba(210, 175, 66, 0.3)"
            }`,
            color: statusMessage.startsWith("Error") ? "#ff7875" : "#D2AF42",
            fontFamily: "var(--admin-font-mono)",
            fontSize: "12px",
            borderRadius: "2px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Bulk Actions Floating Bar */}
      {selectedIds.length > 0 && (
        <div className="photos-bulk-bar" role="toolbar" aria-label="Bulk actions">
          <div className="bulk-bar-info">
            <span>
              <strong className="bulk-bar-count">{selectedIds.length}</strong>{" "}
              selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="bulk-bar-clear"
            >
              Deselect all
            </button>
          </div>

          <div className="bulk-actions-group">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBulkStatusChange("PUBLISHED")}
              className="bulk-action-btn published"
            >
              Mark as Published
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBulkStatusChange("DRAFT")}
              className="bulk-action-btn"
            >
              Mark as Draft
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBulkStatusChange("ARCHIVED")}
              className="bulk-action-btn"
            >
              Mark as Archived
            </button>
          </div>
        </div>
      )}

      {/* Search, Filter & Action Toolbar */}
      <div className="photos-toolbar">
        <div className="photos-filters-group">
          {/* Search Input */}
          <div className="photos-search-wrap">
            <span className="photos-search-icon" aria-hidden="true">⌕</span>
            <input
              type="text"
              placeholder="Search by title, slug, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="photos-search-input"
              aria-label="Search photographs"
            />
          </div>

          {/* Status Select */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="photos-select-filter"
            aria-label="Filter by publication status"
          >
            <option value="ALL">All Status ({initialPhotos.length})</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          {/* View Mode Toggle */}
          <div className="photos-view-toggle" role="group" aria-label="Catalog view mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
            >
              <span>☰ Table</span>
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
            >
              <span>⊞ Grid</span>
            </button>
          </div>
        </div>

        {/* Add Photograph Button */}
        <Link href="/admin/photos/new" className="photos-add-btn">
          <span>+</span>
          <span>Add Photograph</span>
        </Link>
      </div>

      {/* Meta Bar */}
      <div className="photos-meta-bar">
        <span>
          Showing {filteredPhotos.length} of {initialPhotos.length} photographs
        </span>
        {search || statusFilter !== "ALL" ? (
          <button
            type="button"
            onClick={handleResetFilters}
            style={{
              background: "none",
              border: "none",
              color: "var(--admin-accent-ochre)",
              fontFamily: "var(--admin-font-mono)",
              fontSize: "11px",
              cursor: "pointer",
              textDecoration: "underline",
              padding: "4px",
            }}
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {/* Empty State */}
      {filteredPhotos.length === 0 ? (
        <div className="photos-empty-state">
          <span className="empty-icon" aria-hidden="true">📷</span>
          <h3 className="empty-title">No Photographs Found</h3>
          <p className="empty-desc">
            {search || statusFilter !== "ALL"
              ? "No portfolio images matched your active search or status filters."
              : "No photographs have been uploaded to the archive database yet."}
          </p>
          {search || statusFilter !== "ALL" ? (
            <button type="button" onClick={handleResetFilters} className="empty-reset-btn">
              Clear Filters
            </button>
          ) : (
            <Link href="/admin/photos/new" className="photos-add-btn" style={{ display: "inline-flex" }}>
              + Upload First Photograph
            </Link>
          )}
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="photos-table-container">
          <table className="photos-table">
            <thead>
              <tr>
                <th className="photo-cell-checkbox">
                  <input
                    type="checkbox"
                    checked={isAllFilteredSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all filtered photographs"
                    className="photo-checkbox"
                  />
                </th>
                <th style={{ width: "80px" }}>Asset</th>
                <th>Title & Slug</th>
                <th>Classification</th>
                <th>Status</th>
                <th>Updated</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPhotos.map((photo) => {
                const isSelected = selectedIds.includes(photo._id);
                return (
                  <tr
                    key={photo._id}
                    style={{
                      backgroundColor: isSelected
                        ? "rgba(210, 175, 66, 0.05)"
                        : undefined,
                    }}
                  >
                    {/* Checkbox */}
                    <td className="photo-cell-checkbox">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(photo._id)}
                        aria-label={`Select photo ${photo.title}`}
                        className="photo-checkbox"
                      />
                    </td>

                    {/* Thumbnail */}
                    <td className="photo-cell-thumb">
                      <div className="photo-thumb-wrap">
                        <Image
                          src={photo.src}
                          alt={photo.title || "Photo asset"}
                          fill
                          style={{ objectFit: "cover" }}
                          sizes="64px"
                        />
                      </div>
                    </td>

                    {/* Title & Slug */}
                    <td>
                      <div className="photo-cell-title" title={photo.title}>
                        {photo.title}
                      </div>
                      <div className="photo-cell-slug">{photo.slug}</div>
                    </td>

                    {/* Classification */}
                    <td>
                      <div className="photo-cell-meta">
                        <span>{photo.year}</span>
                        <span>•</span>
                        <span>{photo.category?.join(", ") || "Uncategorized"}</span>
                        {photo.featured && (
                          <span
                            className="featured-star"
                            title="Featured in Curated Selection"
                          >
                            ★
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`status-pill ${photo.status.toLowerCase()}`}>
                        ● {photo.status}
                      </span>
                    </td>

                    {/* Updated */}
                    <td>
                      <span className="photo-cell-date">
                        {photo.updatedAt
                          ? new Date(photo.updatedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                    </td>

                    {/* Edit Action */}
                    <td style={{ textAlign: "right" }}>
                      <Link
                        href={`/admin/photos/${photo._id}`}
                        className="photo-edit-link"
                      >
                        Edit Asset
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* GRID VIEW (Contact Sheet) */
        <div className="photos-grid">
          {filteredPhotos.map((photo) => {
            const isSelected = selectedIds.includes(photo._id);
            return (
              <div
                key={photo._id}
                className={`photo-grid-card ${isSelected ? "selected" : ""}`}
                style={{
                  border: isSelected
                    ? "2px solid #D2AF42"
                    : undefined,
                }}
              >
                <div className="photo-card-media">
                  <div
                    style={{
                      position: "absolute",
                      top: "8px",
                      left: "8px",
                      zIndex: 3,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(photo._id)}
                      className="photo-checkbox"
                      aria-label={`Select photo ${photo.title}`}
                    />
                  </div>
                  <Image
                    src={photo.src}
                    alt={photo.title || "Photo asset"}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="(max-width: 768px) 100vw, 300px"
                  />
                </div>
                <div className="photo-card-body">
                  <div>
                    <div className="photo-card-header">
                      <h4 className="photo-card-title" title={photo.title}>
                        {photo.title}
                      </h4>
                      {photo.featured && (
                        <span className="featured-star" title="Featured">
                          ★
                        </span>
                      )}
                    </div>
                    <div className="photo-card-slug">{photo.slug}</div>
                  </div>

                  <div className="photo-card-footer">
                    <span className={`status-pill ${photo.status.toLowerCase()}`}>
                      {photo.status}
                    </span>
                    <Link
                      href={`/admin/photos/${photo._id}`}
                      className="photo-edit-link"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
