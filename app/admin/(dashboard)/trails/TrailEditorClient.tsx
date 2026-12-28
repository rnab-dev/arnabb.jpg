"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MediaPickerModal, { MediaPickerPhoto } from "../../../../components/admin/MediaPickerModal";
import { createTrailAction, updateTrailAction, deleteTrailAction } from "./actions";

interface SerializedPhoto {
  _id: string;
  slug: string;
  src: string;
  title: string;
  alt?: string;
  orientation?: string;
  category?: string[];
  year?: string;
}

interface TrailEditorClientProps {
  initialTrail?: any;
  initialPhotos?: SerializedPhoto[];
}

export default function TrailEditorClient({
  initialTrail,
  initialPhotos = [],
}: TrailEditorClientProps) {
  const router = useRouter();
  const isEditing = !!initialTrail;

  // Active view tab: "edit" or "preview"
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  // Form State
  const [formData, setFormData] = useState({
    name: initialTrail?.name || "",
    slug: initialTrail?.slug || "",
    location: initialTrail?.location || "",
    country: initialTrail?.country || "",
    date: initialTrail?.date ? initialTrail.date.slice(0, 10) : "",
    days: initialTrail?.days || "",
    shortDescription: initialTrail?.shortDescription || "",
    diary: initialTrail?.diary || "",
    howToGetThere: initialTrail?.howToGetThere || "",
    gettingAround: initialTrail?.gettingAround || "",
    photographyNotes: initialTrail?.photographyNotes || "",
    favouriteSpots: initialTrail?.favouriteSpots?.join(", ") || "",
    status: initialTrail?.status || "DRAFT",
  });

  // Photo sequence state
  const [sequence, setSequence] = useState<SerializedPhoto[]>(initialPhotos);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Auto-generate slug from name if new trail and slug hasn't been custom edited
    if (name === "name" && !isEditing && formData.slug === formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Reorder sequence
  const moveItem = (index: number, direction: "up" | "down") => {
    const newSeq = [...sequence];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSeq.length) return;

    const [moved] = newSeq.splice(index, 1);
    newSeq.splice(targetIndex, 0, moved);
    setSequence(newSeq);
  };

  const removeItem = (id: string) => {
    setSequence((prev) => prev.filter((p) => p._id !== id));
  };

  // Media Picker selection callback
  const handleMediaPickerSelect = (selected: MediaPickerPhoto[]) => {
    const newPhotos = selected.map((p) => ({
      _id: p._id,
      slug: p.slug,
      src: p.src,
      title: p.title,
      alt: p.alt,
      orientation: p.orientation,
      category: p.category,
      year: p.year,
    }));
    setSequence(newPhotos);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        favouriteSpots: formData.favouriteSpots.split(",").map((s) => s.trim()).filter(Boolean),
        photoIds: sequence.map((p) => p._id),
      };

      let res;
      if (isEditing) {
        res = await updateTrailAction(initialTrail._id, payload);
      } else {
        res = await createTrailAction(payload);
      }

      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/trails");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save trail.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this trail? Photos in the library will NOT be deleted.")) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const res = await deleteTrailAction(initialTrail._id);
      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/trails");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to delete trail.");
      setIsDeleting(false);
    }
  };

  return (
    <div className="photo-editor-container">
      {/* Header */}
      <header className="photo-editor-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <Link href="/admin/trails" className="photo-editor-back-link">
              ← Back to Trails Catalog
            </Link>
            <h1 className="photo-editor-title">
              {isEditing ? `Edit Trail: ${initialTrail.name}` : "Create Photographic Trail"}
            </h1>
          </div>

          {/* Mode Switcher */}
          <div className="photos-view-toggle" role="group" aria-label="Editor display mode">
            <button
              type="button"
              className={`view-toggle-btn ${activeTab === "edit" ? "active" : ""}`}
              onClick={() => setActiveTab("edit")}
            >
              <span>✎ Trail Editor</span>
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${activeTab === "preview" ? "active" : ""}`}
              onClick={() => setActiveTab("preview")}
            >
              <span>👁 Live Preview</span>
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="photo-editor-error" role="alert">
          {error}
        </div>
      )}

      {/* ─── LIVE PREVIEW TAB ─── */}
      {activeTab === "preview" ? (
        <div style={{
          backgroundColor: "#111111",
          border: "1px solid var(--admin-border)",
          padding: "var(--space-8)",
          borderRadius: "2px",
          color: "#F1EFE8"
        }}>
          <div style={{ borderBottom: "1px solid rgba(241, 239, 232, 0.1)", paddingBottom: "24px", marginBottom: "32px" }}>
            <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: "11px", color: "#D2AF42", letterSpacing: "0.1em" }}>
              PREVIEW MODE • {formData.status}
            </span>
            <h1 style={{ fontFamily: "var(--font-playfair)", fontSize: "40px", fontWeight: 400, margin: "8px 0" }}>
              {formData.name || "Untitled Trail"}
            </h1>
            <p style={{ fontFamily: "var(--font-jetbrains)", fontSize: "12px", color: "#9E9C96" }}>
              {formData.location}{formData.country ? `, ${formData.country}` : ""} • {formData.date || "Date Unset"} • {formData.days ? `${formData.days} DAYS` : ""}
            </p>
          </div>

          {formData.shortDescription && (
            <div style={{ marginBottom: "32px", fontSize: "18px", lineHeight: "1.6", color: "#F1EFE8", maxWidth: "700px" }}>
              {formData.shortDescription}
            </div>
          )}

          {formData.diary && (
            <div style={{ marginBottom: "40px", padding: "24px", backgroundColor: "#0B0B0B", border: "1px solid rgba(241, 239, 232, 0.08)" }}>
              <h3 style={{ fontFamily: "var(--font-playfair)", fontSize: "18px", color: "#D2AF42", marginBottom: "12px" }}>
                The Journey
              </h3>
              <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#D5D2CB", whiteSpace: "pre-line" }}>
                {formData.diary}
              </p>
            </div>
          )}

          <div>
            <h3 style={{ fontFamily: "var(--font-jetbrains)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#D2AF42", marginBottom: "16px" }}>
              Curated Photographic Sequence ({sequence.length} images)
            </h3>
            {sequence.length === 0 ? (
              <p style={{ color: "#777", fontSize: "13px" }}>No photographs selected in sequence.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
                {sequence.map((photo, idx) => (
                  <div key={photo._id} style={{ backgroundColor: "#070707", border: "1px solid rgba(241, 239, 232, 0.1)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                      <Image src={photo.src} alt={photo.title} fill style={{ objectFit: "cover" }} sizes="220px" />
                      <span style={{ position: "absolute", top: "6px", left: "6px", backgroundColor: "rgba(0,0,0,0.75)", color: "#D2AF42", fontSize: "10px", fontFamily: "var(--font-jetbrains)", padding: "2px 6px" }}>
                        #0{idx + 1}
                      </span>
                    </div>
                    <div style={{ padding: "8px 10px" }}>
                      <p style={{ margin: 0, fontSize: "12px", fontWeight: 500, color: "#F1EFE8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {photo.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ─── TRAIL EDITOR TAB ─── */
        <form onSubmit={handleSubmit} className="photo-editor-form">
          {/* SECTION 1: ESSENTIAL TRAIL DETAILS */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">01 / Trail Details</h2>
            <div className="editor-fields-grid">
              <div className="editor-field">
                <label htmlFor="name" className="editor-label">Trail Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. Varanasi, Darjeeling, Delhi"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="slug" className="editor-label">Unique Slug * (URL Identifier)</label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  required
                  value={formData.slug}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input mono"
                  placeholder="e.g. varanasi"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="location" className="editor-label">Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. Northern Highlands"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="country" className="editor-label">Country</label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. India"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="date" className="editor-label">Expedition Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input mono"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="days" className="editor-label">Days on Location</label>
                <input
                  type="number"
                  id="days"
                  name="days"
                  value={formData.days}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input mono"
                  placeholder="e.g. 5"
                />
              </div>

              <div className="editor-field full-width">
                <label htmlFor="shortDescription" className="editor-label">Lead Editorial Introduction</label>
                <textarea
                  id="shortDescription"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-textarea"
                  placeholder="A concise photographic summary of this journey..."
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: FIELD LOGISTICS & DIARY */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">02 / Narrative &amp; Field Record</h2>
            <div className="editor-fields-grid">
              <div className="editor-field full-width">
                <label htmlFor="diary" className="editor-label">The Journey (Field Diary &amp; Reflections)</label>
                <textarea
                  id="diary"
                  name="diary"
                  value={formData.diary}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-textarea"
                  style={{ minHeight: "140px" }}
                  placeholder="Write the unhurried story of the journey, light, and moments..."
                />
              </div>

              <div className="editor-field">
                <label htmlFor="howToGetThere" className="editor-label">How to Get There (Arrival / Transit)</label>
                <input
                  type="text"
                  id="howToGetThere"
                  name="howToGetThere"
                  value={formData.howToGetThere}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="Trains, flights, trailheads..."
                />
              </div>

              <div className="editor-field">
                <label htmlFor="gettingAround" className="editor-label">Getting Around (Local Movement)</label>
                <input
                  type="text"
                  id="gettingAround"
                  name="gettingAround"
                  value={formData.gettingAround}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="Walking routes, ferries, taxis..."
                />
              </div>

              <div className="editor-field">
                <label htmlFor="photographyNotes" className="editor-label">Photography Notes (Light &amp; Gear)</label>
                <input
                  type="text"
                  id="photographyNotes"
                  name="photographyNotes"
                  value={formData.photographyNotes}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="Dawn light, prime lenses, patience..."
                />
              </div>

              <div className="editor-field">
                <label htmlFor="favouriteSpots" className="editor-label">Favourite Spots (Comma Separated)</label>
                <input
                  type="text"
                  id="favouriteSpots"
                  name="favouriteSpots"
                  value={formData.favouriteSpots}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="Ghats, old alleyways, ridge overlook"
                />
              </div>
            </div>
          </section>

          {/* SECTION 3: VISUAL SEQUENCE BUILDER */}
          <section className="photo-editor-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 className="editor-section-title" style={{ borderBottom: "none", margin: 0, padding: 0 }}>
                  03 / Photographic Sequence ({sequence.length})
                </h2>
                <p style={{ fontSize: "12px", color: "var(--admin-text-muted)", margin: "4px 0 0 0" }}>
                  Selected photographs appear on the public trail page in this exact sequential order.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(true)}
                className="photos-add-btn"
                style={{ minHeight: "36px", padding: "6px 14px", fontSize: "11px" }}
              >
                + Select from Media Library
              </button>
            </div>

            {sequence.length === 0 ? (
              <div className="photos-empty-state" style={{ padding: "32px 16px" }}>
                <span className="empty-icon" aria-hidden="true">📷</span>
                <h4 style={{ fontFamily: "var(--font-playfair)", fontSize: "16px", margin: "0 0 8px 0" }}>
                  No Photographs in Sequence
                </h4>
                <p style={{ fontSize: "13px", color: "var(--admin-text-muted)", margin: "0 0 16px 0" }}>
                  Select existing high-resolution photographs from the archive to build this trail's visual record.
                </p>
                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="photos-add-btn"
                  style={{ display: "inline-flex" }}
                >
                  Open Media Library
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {sequence.map((photo, index) => (
                  <div
                    key={photo._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 14px",
                      backgroundColor: "var(--admin-surface-sunken)",
                      border: "1px solid var(--admin-border)",
                      borderRadius: "2px",
                      gap: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <span
                        style={{
                          fontFamily: "var(--admin-font-mono)",
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "var(--admin-accent-ochre)",
                          minWidth: "24px",
                        }}
                      >
                        #{(index + 1).toString().padStart(2, "0")}
                      </span>

                      <div
                        style={{
                          position: "relative",
                          width: "48px",
                          height: "48px",
                          backgroundColor: "#000",
                          borderRadius: "2px",
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        <Image src={photo.src} alt={photo.title} fill style={{ objectFit: "cover" }} sizes="48px" />
                      </div>

                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--admin-text)" }}>
                          {photo.title}
                        </div>
                        <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>
                          {photo.slug} • {photo.orientation || "landscape"}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button
                        type="button"
                        onClick={() => moveItem(index, "up")}
                        disabled={index === 0}
                        title="Move Earlier"
                        style={{
                          background: "none",
                          border: "1px solid var(--admin-border)",
                          color: "var(--admin-text)",
                          padding: "4px 8px",
                          cursor: index === 0 ? "not-allowed" : "pointer",
                          opacity: index === 0 ? 0.3 : 1,
                          fontSize: "12px",
                          borderRadius: "2px",
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(index, "down")}
                        disabled={index === sequence.length - 1}
                        title="Move Later"
                        style={{
                          background: "none",
                          border: "1px solid var(--admin-border)",
                          color: "var(--admin-text)",
                          padding: "4px 8px",
                          cursor: index === sequence.length - 1 ? "not-allowed" : "pointer",
                          opacity: index === sequence.length - 1 ? 0.3 : 1,
                          fontSize: "12px",
                          borderRadius: "2px",
                        }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(photo._id)}
                        title="Remove from Trail"
                        style={{
                          background: "none",
                          border: "1px solid rgba(255, 107, 107, 0.3)",
                          color: "#ff7875",
                          padding: "4px 10px",
                          cursor: "pointer",
                          fontSize: "12px",
                          borderRadius: "2px",
                          marginLeft: "6px",
                        }}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 4: PUBLICATION & SUBMIT */}
          <div className="editor-actions-bar">
            <div className="editor-status-controls">
              <div className="editor-field" style={{ minWidth: "160px" }}>
                <label htmlFor="status" className="editor-label">Publication Status</label>
                <select
                  name="status"
                  id="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-select"
                >
                  <option value="DRAFT">Draft (Private)</option>
                  <option value="PUBLISHED">Published (Public)</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <span style={{ fontSize: "12px", color: "var(--admin-text-muted)" }}>
                {formData.status === "PUBLISHED"
                  ? "● Will be rendered on /trails and /trails/[slug]"
                  : "○ Private draft — accessible only in Editorial Studio"}
              </span>
            </div>

            <div className="editor-buttons-group">
              <Link href="/admin/trails" className="editor-cancel-btn">
                Cancel
              </Link>
              <button type="submit" disabled={isSubmitting} className="editor-submit-btn">
                {isSubmitting
                  ? "Saving Trail..."
                  : isEditing
                  ? "Save Trail Changes"
                  : "Create Trail"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* DANGER ZONE FOR EXISTING TRAILS */}
      {isEditing && (
        <div className="editor-danger-zone">
          <div>
            <h4 className="danger-info-title">Delete Trail</h4>
            <p className="danger-info-desc">
              Permanently remove this trail. Photographs in your library will remain intact.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting || isDeleting}
            className="danger-delete-btn"
          >
            {isDeleting ? "Deleting Trail..." : "Delete Trail"}
          </button>
        </div>
      )}

      {/* REUSABLE MEDIA PICKER MODAL */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={handleMediaPickerSelect}
        multiple={true}
        initialSelectedIds={sequence.map((p) => p._id)}
        title="Add Photographs to Trail Sequence"
        confirmLabel={`Save ${sequence.length > 0 ? "Sequence" : "Selection"}`}
      />
    </div>
  );
}

