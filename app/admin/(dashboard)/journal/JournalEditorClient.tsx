"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MediaPickerModal, { MediaPickerPhoto } from "../../../../components/admin/MediaPickerModal";
import { createJournalAction, updateJournalAction, deleteJournalAction } from "./actions";

interface SerializedPhoto {
  _id: string;
  slug: string;
  src: string;
  title: string;
  alt?: string;
  orientation?: string;
}

interface TrailOption {
  _id: string;
  name: string;
  slug: string;
}

interface JournalEditorClientProps {
  initialEntry?: any;
  initialCoverPhoto?: SerializedPhoto | null;
  initialRelatedPhotos?: SerializedPhoto[];
  trails?: TrailOption[];
}

export default function JournalEditorClient({
  initialEntry,
  initialCoverPhoto = null,
  initialRelatedPhotos = [],
  trails = [],
}: JournalEditorClientProps) {
  const router = useRouter();
  const isEditing = !!initialEntry;

  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  // Form State
  const [formData, setFormData] = useState({
    title: initialEntry?.title || "",
    slug: initialEntry?.slug || "",
    excerpt: initialEntry?.excerpt || "",
    body: initialEntry?.body || "",
    date: initialEntry?.date ? initialEntry.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
    relatedTrailId: initialEntry?.relatedTrailId || "",
    tags: initialEntry?.tags?.join(", ") || "",
    status: initialEntry?.status || "DRAFT",
  });

  // Photo state
  const [coverPhoto, setCoverPhoto] = useState<SerializedPhoto | null>(initialCoverPhoto);
  const [relatedPhotos, setRelatedPhotos] = useState<SerializedPhoto[]>(initialRelatedPhotos);

  // Modals state
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);
  const [isRelatedPickerOpen, setIsRelatedPickerOpen] = useState(false);
  const [isInlinePickerOpen, setIsInlinePickerOpen] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reading time and word count
  const metrics = useMemo(() => {
    const text = formData.body.trim();
    if (!text) return { words: 0, readingTime: "0 MIN READ" };
    const words = text.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return { words, readingTime: `${minutes} MIN READ` };
  }, [formData.body]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Auto-generate slug from title if new entry
    if (name === "title" && !isEditing && formData.slug === formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Helper to append formatting blocks to body
  const insertBlock = (prefix: string, placeholder: string = "") => {
    setFormData((prev) => ({
      ...prev,
      body: prev.body ? `${prev.body}\n\n${prefix}${placeholder}` : `${prefix}${placeholder}`,
    }));
  };

  // Cover photo select handler
  const handleCoverSelect = (selected: MediaPickerPhoto[]) => {
    if (selected[0]) {
      setCoverPhoto({
        _id: selected[0]._id,
        slug: selected[0].slug,
        src: selected[0].src,
        title: selected[0].title,
        alt: selected[0].alt,
        orientation: selected[0].orientation,
      });
    }
  };

  // Related photos select handler
  const handleRelatedSelect = (selected: MediaPickerPhoto[]) => {
    const mapped = selected.map((p) => ({
      _id: p._id,
      slug: p.slug,
      src: p.src,
      title: p.title,
      alt: p.alt,
      orientation: p.orientation,
    }));
    setRelatedPhotos(mapped);
  };

  // Inline photo insert handler
  const handleInlinePhotoSelect = (selected: MediaPickerPhoto[]) => {
    if (selected[0]) {
      const markdown = `\n\n![${selected[0].title}](${selected[0].src})\n*${selected[0].title}*\n`;
      setFormData((prev) => ({
        ...prev,
        body: prev.body + markdown,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(",").map((t) => t.trim()).filter(Boolean),
        coverImage: coverPhoto ? coverPhoto._id : null,
        relatedPhotoIds: relatedPhotos.map((p) => p._id),
      };

      let res;
      if (isEditing) {
        res = await updateJournalAction(initialEntry._id, payload);
      } else {
        res = await createJournalAction(payload);
      }

      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/journal");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save journal story.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this journal story?")) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const res = await deleteJournalAction(initialEntry._id);
      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/journal");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to delete journal story.");
      setIsDeleting(false);
    }
  };

  // Render paragraphs in preview
  const previewParagraphs = useMemo(() => {
    if (!formData.body) return [];
    return formData.body.split(/\n\s*\n/).filter((b) => b.trim().length > 0);
  }, [formData.body]);

  return (
    <div className="photo-editor-container">
      {/* Header */}
      <header className="photo-editor-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <Link href="/admin/journal" className="photo-editor-back-link">
              ← Back to Journal Catalog
            </Link>
            <h1 className="photo-editor-title">
              {isEditing ? `Edit: ${initialEntry.title}` : "Write Journal Story"}
            </h1>
          </div>

          <div className="photos-view-toggle" role="group" aria-label="Editor display mode">
            <button
              type="button"
              className={`view-toggle-btn ${activeTab === "edit" ? "active" : ""}`}
              onClick={() => setActiveTab("edit")}
            >
              <span>✎ Writing Canvas</span>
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
              JOURNAL STORY PREVIEW • {formData.status}
            </span>
            <div style={{ display: "flex", gap: "12px", fontFamily: "var(--font-jetbrains)", fontSize: "11px", color: "#888680", marginTop: "4px" }}>
              <span>{formData.date}</span>
              <span>•</span>
              <span>{metrics.readingTime}</span>
              <span>•</span>
              <span>{metrics.words} WORDS</span>
            </div>
            <h1 style={{ fontFamily: "var(--font-playfair)", fontSize: "40px", fontWeight: 400, margin: "12px 0 8px 0", lineHeight: 1.15 }}>
              {formData.title || "Untitled Essay"}
            </h1>
            {formData.excerpt && (
              <p style={{ fontSize: "18px", color: "#D5D2CB", lineHeight: "1.6", maxWidth: "700px" }}>
                {formData.excerpt}
              </p>
            )}
          </div>

          {coverPhoto && (
            <div style={{ marginBottom: "36px" }}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", backgroundColor: "#070707", borderRadius: "2px", overflow: "hidden" }}>
                <Image src={coverPhoto.src} alt={coverPhoto.title} fill style={{ objectFit: "cover" }} sizes="100vw" />
              </div>
              <p style={{ fontFamily: "var(--font-jetbrains)", fontSize: "11px", color: "#888680", marginTop: "8px" }}>
                Cover: {coverPhoto.title}
              </p>
            </div>
          )}

          {/* Body Render */}
          <div style={{ maxWidth: "740px", margin: "0 auto", lineHeight: "1.8", fontSize: "16px", color: "#F1EFE8" }}>
            {previewParagraphs.length === 0 ? (
              <p style={{ color: "#777", fontStyle: "italic" }}>No article body text written yet.</p>
            ) : (
              previewParagraphs.map((block, i) => {
                const trimmed = block.trim();
                if (trimmed.startsWith("## ")) {
                  return (
                    <h2 key={i} style={{ fontFamily: "var(--font-playfair)", fontSize: "26px", margin: "32px 0 12px 0", color: "#F1EFE8" }}>
                      {trimmed.replace(/^##\s+/, "")}
                    </h2>
                  );
                }
                if (trimmed.startsWith("### ")) {
                  return (
                    <h3 key={i} style={{ fontFamily: "var(--font-jetbrains)", fontSize: "14px", letterSpacing: "0.08em", textTransform: "uppercase", margin: "24px 0 8px 0", color: "#D2AF42" }}>
                      {trimmed.replace(/^###\s+/, "")}
                    </h3>
                  );
                }
                if (trimmed.startsWith("> ")) {
                  return (
                    <blockquote key={i} style={{ borderLeft: "3px solid #D2AF42", paddingLeft: "20px", margin: "24px 0", fontStyle: "italic", color: "#D5D2CB" }}>
                      {trimmed.replace(/^>\s+/, "")}
                    </blockquote>
                  );
                }
                if (trimmed === "---") {
                  return <hr key={i} style={{ border: "none", borderTop: "1px solid rgba(241, 239, 232, 0.15)", margin: "32px 0" }} />;
                }
                return (
                  <p key={i} style={{ marginBottom: "20px", color: "#D5D2CB" }}>
                    {trimmed}
                  </p>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* ─── WRITING CANVAS TAB ─── */
        <form onSubmit={handleSubmit} className="photo-editor-form">
          {/* SECTION 1: ARTICLE DETAILS */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">01 / Article Details</h2>
            <div className="editor-fields-grid">
              <div className="editor-field full-width">
                <label htmlFor="title" className="editor-label">Story Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. Walking Without Looking for a Photograph"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="slug" className="editor-label">Unique Slug *</label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  required
                  value={formData.slug}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input mono"
                  placeholder="e.g. walking-without-looking"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="date" className="editor-label">Publication Date</label>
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
                <label htmlFor="relatedTrailId" className="editor-label">Linked Trail (Optional)</label>
                <select
                  id="relatedTrailId"
                  name="relatedTrailId"
                  value={formData.relatedTrailId}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-select"
                >
                  <option value="">No Associated Trail</option>
                  {trails.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>
              </div>

              <div className="editor-field">
                <label htmlFor="tags" className="editor-label">Tags (Comma Separated)</label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. STREET, OBSERVATION, LIGHT"
                />
              </div>

              <div className="editor-field full-width">
                <label htmlFor="excerpt" className="editor-label">Subtitle / Editorial Excerpt</label>
                <textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-textarea"
                  style={{ minHeight: "80px" }}
                  placeholder="A concise synopsis or opening reflection for the archive..."
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: COVER PHOTOGRAPH */}
          <section className="photo-editor-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 className="editor-section-title" style={{ borderBottom: "none", margin: 0, padding: 0 }}>
                  02 / Cover Photograph
                </h2>
                <p style={{ fontSize: "12px", color: "var(--admin-text-muted)", margin: "4px 0 0 0" }}>
                  Hero image displayed at the head of the essay.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCoverPickerOpen(true)}
                className="photos-add-btn"
                style={{ minHeight: "36px", padding: "6px 14px", fontSize: "11px" }}
              >
                {coverPhoto ? "Change Cover Photo" : "+ Select Cover Photo"}
              </button>
            </div>

            {coverPhoto ? (
              <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px", backgroundColor: "var(--admin-surface-sunken)", border: "1px solid var(--admin-border)", borderRadius: "2px" }}>
                <div style={{ position: "relative", width: "120px", height: "80px", backgroundColor: "#000", borderRadius: "2px", overflow: "hidden", flexShrink: 0 }}>
                  <Image src={coverPhoto.src} alt={coverPhoto.title} fill style={{ objectFit: "cover" }} sizes="120px" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--admin-text)" }}>{coverPhoto.title}</div>
                  <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>
                    {coverPhoto.slug} • {coverPhoto.orientation}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCoverPhoto(null)}
                  style={{ background: "none", border: "1px solid rgba(255, 107, 107, 0.3)", color: "#ff7875", padding: "6px 10px", fontSize: "11px", cursor: "pointer", borderRadius: "2px" }}
                >
                  Remove Cover
                </button>
              </div>
            ) : (
              <p style={{ fontSize: "13px", color: "var(--admin-text-faint)", margin: 0 }}>
                No cover photograph currently selected.
              </p>
            )}
          </section>

          {/* SECTION 3: STRUCTURED WRITING CANVAS */}
          <section className="photo-editor-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "12px" }}>
              <h2 className="editor-section-title" style={{ borderBottom: "none", margin: 0, padding: 0 }}>
                03 / Structured Writing Canvas
              </h2>
              <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-accent-ochre)" }}>
                {metrics.words} words • {metrics.readingTime}
              </div>
            </div>

            {/* Formatting Toolbar */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "12px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => insertBlock("## ", "Section Heading")}
                className="bulk-action-btn"
                title="Add Section Heading"
              >
                + Heading 2
              </button>
              <button
                type="button"
                onClick={() => insertBlock("### ", "Subheading")}
                className="bulk-action-btn"
                title="Add Minor Subheading"
              >
                + Subheading 3
              </button>
              <button
                type="button"
                onClick={() => insertBlock("> ", "Editorial quote or reflective excerpt")}
                className="bulk-action-btn"
                title="Add Blockquote"
              >
                + Blockquote
              </button>
              <button
                type="button"
                onClick={() => insertBlock("---")}
                className="bulk-action-btn"
                title="Add Horizontal Divider"
              >
                + Divider
              </button>
              <button
                type="button"
                onClick={() => setIsInlinePickerOpen(true)}
                className="bulk-action-btn published"
                title="Insert Photo from Media Library"
              >
                📷 Insert Library Photo
              </button>
            </div>

            <textarea
              id="body"
              name="body"
              value={formData.body}
              onChange={handleInputChange}
              disabled={isSubmitting}
              className="editor-textarea"
              style={{ minHeight: "360px", fontFamily: "var(--admin-font-mono)", fontSize: "13px", lineHeight: "1.7" }}
              placeholder="Begin writing your photographic essay or observations here..."
            />
          </section>

          {/* SECTION 4: RELATED PHOTOGRAPHS */}
          <section className="photo-editor-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 className="editor-section-title" style={{ borderBottom: "none", margin: 0, padding: 0 }}>
                  04 / Associated Photo Studies ({relatedPhotos.length})
                </h2>
                <p style={{ fontSize: "12px", color: "var(--admin-text-muted)", margin: "4px 0 0 0" }}>
                  Selected photographs appear in the closing gallery of this story.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRelatedPickerOpen(true)}
                className="photos-add-btn"
                style={{ minHeight: "36px", padding: "6px 14px", fontSize: "11px" }}
              >
                + Select Related Photos
              </button>
            </div>

            {relatedPhotos.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px" }}>
                {relatedPhotos.map((photo) => (
                  <div key={photo._id} style={{ backgroundColor: "var(--admin-surface-sunken)", border: "1px solid var(--admin-border)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                      <Image src={photo.src} alt={photo.title} fill style={{ objectFit: "cover" }} sizes="140px" />
                    </div>
                    <div style={{ padding: "6px 8px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {photo.title}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 5: PUBLICATION & SUBMIT */}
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
                  ? "● Will appear on /journal and /journal/[slug]"
                  : "○ Private draft — accessible only in Editorial Studio"}
              </span>
            </div>

            <div className="editor-buttons-group">
              <Link href="/admin/journal" className="editor-cancel-btn">
                Cancel
              </Link>
              <button type="submit" disabled={isSubmitting} className="editor-submit-btn">
                {isSubmitting
                  ? "Saving Story..."
                  : isEditing
                  ? "Save Story Changes"
                  : "Publish Story"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* DANGER ZONE FOR EXISTING ESSAYS */}
      {isEditing && (
        <div className="editor-danger-zone">
          <div>
            <h4 className="danger-info-title">Delete Journal Story</h4>
            <p className="danger-info-desc">
              Permanently remove this journal essay. Photographs in your library will remain intact.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting || isDeleting}
            className="danger-delete-btn"
          >
            {isDeleting ? "Deleting Story..." : "Delete Story"}
          </button>
        </div>
      )}

      {/* COVER MEDIA PICKER */}
      <MediaPickerModal
        isOpen={isCoverPickerOpen}
        onClose={() => setIsCoverPickerOpen(false)}
        onSelect={handleCoverSelect}
        multiple={false}
        initialSelectedIds={coverPhoto ? [coverPhoto._id] : []}
        title="Select Cover Photograph"
      />

      {/* RELATED PHOTOS PICKER */}
      <MediaPickerModal
        isOpen={isRelatedPickerOpen}
        onClose={() => setIsRelatedPickerOpen(false)}
        onSelect={handleRelatedSelect}
        multiple={true}
        initialSelectedIds={relatedPhotos.map((p) => p._id)}
        title="Select Associated Photographs"
      />

      {/* INLINE PHOTO PICKER */}
      <MediaPickerModal
        isOpen={isInlinePickerOpen}
        onClose={() => setIsInlinePickerOpen(false)}
        onSelect={handleInlinePhotoSelect}
        multiple={false}
        title="Insert Photograph into Manuscript"
        confirmLabel="Insert Photo Block"
      />
    </div>
  );
}

