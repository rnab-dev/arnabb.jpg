"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import { getLibraryPhotosAction } from "../../app/admin/(dashboard)/photos/actions";
import "./media-picker.css";

export interface MediaPickerPhoto {
  _id: string;
  slug: string;
  filename: string;
  src: string;
  width: number;
  height: number;
  orientation: string;
  title: string;
  category: string[];
  year: string;
  status: string;
  alt: string;
}

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selected: MediaPickerPhoto[]) => void;
  multiple?: boolean;
  initialSelectedIds?: string[];
  title?: string;
  confirmLabel?: string;
}

export default function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  multiple = false,
  initialSelectedIds = [],
  title = "Select Photograph",
  confirmLabel,
}: MediaPickerModalProps) {
  const [photos, setPhotos] = useState<MediaPickerPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds);

  // Load photos when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    getLibraryPhotosAction()
      .then((data) => {
        if (isMounted) {
          setPhotos(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch library photos for picker:", err);
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Synchronize initialSelectedIds when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedIds(initialSelectedIds || []);
    }
  }, [isOpen, initialSelectedIds]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Categories list derived from photos
  const categories = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => {
      p.category?.forEach((c) => set.add(c.toUpperCase()));
    });
    return Array.from(set).sort();
  }, [photos]);

  // Filtered photos
  const filteredPhotos = useMemo(() => {
    const q = search.toLowerCase().trim();
    return photos.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.filename.toLowerCase().includes(q);

      const matchesCat =
        selectedCategory === "ALL" ||
        p.category?.some((c) => c.toUpperCase() === selectedCategory);

      const matchesStatus =
        selectedStatus === "ALL" || p.status === selectedStatus;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [photos, search, selectedCategory, selectedStatus]);

  // Toggle selection
  const handleToggleSelect = useCallback(
    (photoId: string) => {
      if (!multiple) {
        setSelectedIds([photoId]);
        return;
      }

      setSelectedIds((prev) => {
        if (prev.includes(photoId)) {
          return prev.filter((id) => id !== photoId);
        } else {
          return [...prev, photoId];
        }
      });
    },
    [multiple]
  );

  // Confirm selection
  const handleConfirm = () => {
    const selectedObjects = selectedIds
      .map((id) => photos.find((p) => p._id === id))
      .filter((p): p is MediaPickerPhoto => p !== undefined);

    onSelect(selectedObjects);
    onClose();
  };

  if (!isOpen) return null;

  const defaultButtonLabel = multiple
    ? `Select ${selectedIds.length} Photograph${selectedIds.length === 1 ? "" : "s"}`
    : "Confirm Selection";

  return (
    <div
      className="media-picker-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="media-picker-dialog">
        {/* Header */}
        <header className="media-picker-header">
          <div className="picker-header-titles">
            <h2 id="picker-dialog-title" className="picker-title">
              {title}
            </h2>
            <span className="picker-subtitle">
              {multiple
                ? "MULTI-SELECT SEQUENCE BUILDER"
                : "SINGLE ASSET SELECTION"}
            </span>
          </div>
          <button
            type="button"
            className="picker-close-btn"
            onClick={onClose}
            aria-label="Close media selector"
          >
            ✕
          </button>
        </header>

        {/* Toolbar */}
        <div className="media-picker-toolbar">
          <input
            type="text"
            placeholder="Search by title, slug, or filename..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="picker-search-input"
            aria-label="Filter photographs by query"
          />

          <div className="picker-filters">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="picker-select"
              aria-label="Filter by category"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="picker-select"
              aria-label="Filter by status"
            >
              <option value="ALL">All Status</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>

        {/* Body */}
        <div className="media-picker-body">
          {loading ? (
            <div className="picker-loading">
              <span>SCANNING ARCHIVE ASSETS...</span>
            </div>
          ) : filteredPhotos.length === 0 ? (
            <div className="picker-empty-state">
              <span className="picker-empty-icon" aria-hidden="true">📷</span>
              <h3 className="picker-empty-title">No Matching Photographs</h3>
              <p className="picker-empty-desc">
                {photos.length === 0
                  ? "The photographic archive contains no images yet. Upload photos first."
                  : "No archive photographs match your active filter."}
              </p>
            </div>
          ) : (
            <div className="picker-grid">
              {filteredPhotos.map((photo) => {
                const isSelected = selectedIds.includes(photo._id);
                const orderIndex = multiple
                  ? selectedIds.indexOf(photo._id) + 1
                  : 0;

                return (
                  <div
                    key={photo._id}
                    className={`picker-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleToggleSelect(photo._id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleToggleSelect(photo._id);
                      }
                    }}
                    aria-pressed={isSelected}
                  >
                    {/* Multi-select order badge or single-select radio */}
                    {multiple ? (
                      isSelected && (
                        <span className="picker-badge-order" title={`Order sequence #${orderIndex}`}>
                          {orderIndex}
                        </span>
                      )
                    ) : (
                      <span className="picker-radio-indicator" aria-hidden="true">
                        {isSelected && <span className="picker-radio-dot" />}
                      </span>
                    )}

                    {/* Media Thumbnail */}
                    <div className="picker-card-media">
                      <Image
                        src={photo.src}
                        alt={photo.alt || photo.title}
                        fill
                        sizes="200px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>

                    {/* Meta info */}
                    <div className="picker-card-body">
                      <div className="picker-card-title" title={photo.title}>
                        {photo.title}
                      </div>
                      <div className="picker-card-meta">
                        <span>{photo.year}</span>
                        <span>{photo.orientation}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="media-picker-footer">
          <div className="picker-selected-summary">
            <span>
              Selected:{" "}
              <strong className="picker-selected-count">
                {selectedIds.length}
              </strong>{" "}
              {multiple ? "assets" : "asset"}
            </span>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="picker-clear-btn"
              >
                Clear Selection
              </button>
            )}
          </div>

          <div className="picker-actions">
            <button
              type="button"
              className="picker-cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="picker-confirm-btn"
              onClick={handleConfirm}
              disabled={selectedIds.length === 0}
            >
              {confirmLabel || defaultButtonLabel}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

