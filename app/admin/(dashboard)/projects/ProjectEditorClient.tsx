"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MediaPickerModal, { MediaPickerPhoto } from "../../../../components/admin/MediaPickerModal";
import { createProjectAction, updateProjectAction, deleteProjectAction } from "./actions";

interface SerializedPhoto {
  _id: string;
  slug: string;
  src: string;
  title: string;
  alt?: string;
  orientation?: string;
}

export type StoryBlockData =
  | { type: "asymmetric-duo"; dominant: SerializedPhoto; supporting: SerializedPhoto }
  | { type: "asymmetric-reverse"; dominant: SerializedPhoto; supporting: SerializedPhoto }
  | { type: "full-width"; image: SerializedPhoto }
  | { type: "centered-portrait"; image: SerializedPhoto }
  | { type: "image-text"; image: SerializedPhoto; text: string }
  | { type: "image-text-reverse"; image: SerializedPhoto; text: string }
  | { type: "supporting-sequence"; images: SerializedPhoto[] };

interface ProjectEditorClientProps {
  initialProject?: any;
  initialPrimaryPhoto?: SerializedPhoto | null;
  initialSecondaryPhotos?: SerializedPhoto[];
}

const THEMES = [
  { id: "ivory", label: "Ivory", bg: "#F1EFE8", text: "#111111", desc: "Warm off-white archive field" },
  { id: "gray", label: "Gray", bg: "#D5D2CB", text: "#111111", desc: "Muted warm neutral" },
  { id: "black", label: "Black", bg: "#111111", text: "#F1EFE8", desc: "Cinematic photographic black" },
  { id: "ochre", label: "Ochre", bg: "#D2AF42", text: "#111111", desc: "Earthy editorial accent" },
];

export default function ProjectEditorClient({
  initialProject,
  initialPrimaryPhoto = null,
  initialSecondaryPhotos = [],
}: ProjectEditorClientProps) {
  const router = useRouter();
  const isEditing = !!initialProject;

  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  // Form State
  const [formData, setFormData] = useState({
    title: initialProject?.title || "",
    slug: initialProject?.slug || "",
    label: initialProject?.label || "FEATURED WORK 01",
    year: initialProject?.year || new Date().getFullYear().toString(),
    category: initialProject?.category || "PLACE",
    location: initialProject?.location || "INDIA",
    description: initialProject?.description || "",
    tags: initialProject?.tags?.join(", ") || "",
    theme: initialProject?.theme || "ivory",
    status: initialProject?.status || "DRAFT",
  });

  const [primaryPhoto, setPrimaryPhoto] = useState<SerializedPhoto | null>(initialPrimaryPhoto);
  const [secondaryPhotos, setSecondaryPhotos] = useState<SerializedPhoto[]>(initialSecondaryPhotos);
  const [storyBlocks, setStoryBlocks] = useState<StoryBlockData[]>(
    Array.isArray(initialProject?.storyBlocks) ? initialProject.storyBlocks : []
  );

  // Modals state
  const [pickerConfig, setPickerConfig] = useState<{
    isOpen: boolean;
    multiple: boolean;
    title: string;
    target: "primary" | "secondaries" | { blockIndex: number; slot: string };
  }>({
    isOpen: false,
    multiple: false,
    title: "Select Photograph",
    target: "primary",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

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

  // Media Picker callback
  const handleMediaPickerSelect = (selected: MediaPickerPhoto[]) => {
    if (pickerConfig.target === "primary" && selected[0]) {
      setPrimaryPhoto({
        _id: selected[0]._id,
        slug: selected[0].slug,
        src: selected[0].src,
        title: selected[0].title,
        alt: selected[0].alt,
        orientation: selected[0].orientation,
      });
    } else if (pickerConfig.target === "secondaries") {
      const mapped = selected.slice(0, 2).map((p) => ({
        _id: p._id,
        slug: p.slug,
        src: p.src,
        title: p.title,
        alt: p.alt,
        orientation: p.orientation,
      }));
      setSecondaryPhotos(mapped);
    } else if (typeof pickerConfig.target === "object") {
      const { blockIndex, slot } = pickerConfig.target;
      const updated = [...storyBlocks];
      const block: any = { ...updated[blockIndex] };

      if (slot === "images") {
        block.images = selected.map((p) => ({
          _id: p._id,
          slug: p.slug,
          src: p.src,
          title: p.title,
          alt: p.alt,
          orientation: p.orientation,
        }));
      } else if (selected[0]) {
        block[slot] = {
          _id: selected[0]._id,
          slug: selected[0].slug,
          src: selected[0].src,
          title: selected[0].title,
          alt: selected[0].alt,
          orientation: selected[0].orientation,
        };
      }
      updated[blockIndex] = block;
      setStoryBlocks(updated);
    }
  };

  // Story Block manipulation
  const addBlock = (type: StoryBlockData["type"]) => {
    let dummyPhoto: SerializedPhoto = primaryPhoto || {
      _id: "",
      slug: "",
      src: "",
      title: "Select Photo",
    };

    let newBlock: any;
    if (type === "asymmetric-duo" || type === "asymmetric-reverse") {
      newBlock = { type, dominant: dummyPhoto, supporting: dummyPhoto };
    } else if (type === "full-width" || type === "centered-portrait") {
      newBlock = { type, image: dummyPhoto };
    } else if (type === "image-text" || type === "image-text-reverse") {
      newBlock = { type, image: dummyPhoto, text: "Curatorial text accompanying the photograph..." };
    } else if (type === "supporting-sequence") {
      newBlock = { type, images: [dummyPhoto, dummyPhoto] };
    }

    setStoryBlocks((prev) => [...prev, newBlock]);
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= storyBlocks.length) return;
    const updated = [...storyBlocks];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setStoryBlocks(updated);
  };

  const removeBlock = (index: number) => {
    setStoryBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const updateBlockText = (index: number, text: string) => {
    const updated: any = [...storyBlocks];
    updated[index] = { ...updated[index], text };
    setStoryBlocks(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryPhoto) {
      setError("Please select a primary photograph before saving.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(",").map((t) => t.trim()).filter(Boolean),
        primary: primaryPhoto._id,
        secondaries: secondaryPhotos.map((p) => p._id),
        storyBlocks,
      };

      let res;
      if (isEditing) {
        res = await updateProjectAction(initialProject._id, payload);
      } else {
        res = await createProjectAction(payload);
      }

      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save project.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this project? Photographs in your library will remain intact.")) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const res = await deleteProjectAction(initialProject._id);
      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to delete project.");
      setIsDeleting(false);
    }
  };

  const selectedThemeObj = THEMES.find((t) => t.id === formData.theme) || THEMES[0];

  return (
    <div className="photo-editor-container">
      {/* Header */}
      <header className="photo-editor-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <Link href="/admin/projects" className="photo-editor-back-link">
              ← Back to Projects Catalog
            </Link>
            <h1 className="photo-editor-title">
              {isEditing ? `Edit Project: ${initialProject.title}` : "Curate New Project"}
            </h1>
          </div>

          <div className="photos-view-toggle" role="group" aria-label="Editor display mode">
            <button
              type="button"
              className={`view-toggle-btn ${activeTab === "edit" ? "active" : ""}`}
              onClick={() => setActiveTab("edit")}
            >
              <span>✎ Project Composer</span>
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
          backgroundColor: selectedThemeObj.bg,
          color: selectedThemeObj.text,
          padding: "var(--space-10) var(--space-8)",
          borderRadius: "2px",
          minHeight: "800px",
          transition: "background-color 200ms ease",
        }}>
          <div style={{ borderBottom: `1px solid ${selectedThemeObj.text === "#111111" ? "rgba(17,17,17,0.15)" : "rgba(241,239,232,0.15)"}`, paddingBottom: "24px", marginBottom: "32px" }}>
            <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase" }}>
              {formData.label} • {formData.year} • {formData.category}
            </span>
            <h1 style={{ fontFamily: "var(--font-playfair)", fontSize: "48px", fontWeight: 400, margin: "12px 0 8px 0", letterSpacing: "0.04em" }}>
              {formData.title || "UNTITLED PROJECT"}
            </h1>
            <p style={{ fontSize: "16px", maxWidth: "600px", lineHeight: "1.6", opacity: 0.85 }}>
              {formData.description}
            </p>
          </div>

          {/* Primary & Secondaries */}
          {primaryPhoto && (
            <div style={{ marginBottom: "48px" }}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "16/10", overflow: "hidden", backgroundColor: "rgba(0,0,0,0.05)" }}>
                <Image src={primaryPhoto.src} alt={primaryPhoto.title} fill style={{ objectFit: "cover" }} sizes="100vw" />
              </div>
            </div>
          )}

          {/* Story Blocks Preview */}
          <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
            {storyBlocks.map((block: any, idx) => (
              <div key={idx} style={{ padding: "20px", border: "1px dashed rgba(0,0,0,0.15)" }}>
                <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.6, display: "block", marginBottom: "12px" }}>
                  Block #{idx + 1} — {block.type}
                </span>

                {block.type === "full-width" && block.image?.src && (
                  <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", overflow: "hidden" }}>
                    <Image src={block.image.src} alt={block.image.title} fill style={{ objectFit: "cover" }} />
                  </div>
                )}

                {block.type === "centered-portrait" && block.image?.src && (
                  <div style={{ position: "relative", width: "60%", margin: "0 auto", aspectRatio: "3/4", overflow: "hidden" }}>
                    <Image src={block.image.src} alt={block.image.title} fill style={{ objectFit: "cover" }} />
                  </div>
                )}

                {(block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") && (
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
                    {block.dominant?.src && (
                      <div style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                        <Image src={block.dominant.src} alt="dominant" fill style={{ objectFit: "cover" }} />
                      </div>
                    )}
                    {block.supporting?.src && (
                      <div style={{ position: "relative", width: "100%", aspectRatio: "3/4" }}>
                        <Image src={block.supporting.src} alt="supporting" fill style={{ objectFit: "cover" }} />
                      </div>
                    )}
                  </div>
                )}

                {(block.type === "image-text" || block.type === "image-text-reverse") && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "center" }}>
                    {block.image?.src && (
                      <div style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                        <Image src={block.image.src} alt="editorial block" fill style={{ objectFit: "cover" }} />
                      </div>
                    )}
                    <p style={{ fontSize: "16px", lineHeight: "1.6" }}>{block.text}</p>
                  </div>
                )}

                {block.type === "supporting-sequence" && Array.isArray(block.images) && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    {block.images.map((img: any, i: number) =>
                      img?.src ? (
                        <div key={i} style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                          <Image src={img.src} alt={`study ${i}`} fill style={{ objectFit: "cover" }} />
                        </div>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ─── PROJECT COMPOSER TAB ─── */
        <form onSubmit={handleSubmit} className="photo-editor-form">
          {/* SECTION 1: ESSENTIAL DETAILS */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">01 / Project Overview</h2>
            <div className="editor-fields-grid">
              <div className="editor-field">
                <label htmlFor="title" className="editor-label">Project Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. OBSERVATIONS, LIGHT STUDIES"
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
                  placeholder="e.g. observations"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="label" className="editor-label">Editorial Label</label>
                <input
                  type="text"
                  id="label"
                  name="label"
                  value={formData.label}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. FEATURED WORK 01"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="year" className="editor-label">Year</label>
                <input
                  type="text"
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input mono"
                  placeholder="e.g. 2026"
                />
              </div>

              <div className="editor-field">
                <label htmlFor="category" className="editor-label">Category</label>
                <input
                  type="text"
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. PLACE, NATURE, DETAILS"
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
                  placeholder="e.g. INDIA, JAPAN"
                />
              </div>

              <div className="editor-field full-width">
                <label htmlFor="tags" className="editor-label">Tags (Comma Separated)</label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-input"
                  placeholder="e.g. DOCUMENTARY, PLACE, DETAIL"
                />
              </div>

              <div className="editor-field full-width">
                <label htmlFor="description" className="editor-label">Project Statement / Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="editor-textarea"
                  style={{ minHeight: "90px" }}
                  placeholder="A curatorial statement about this body of photographic work..."
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: EDITORIAL THEME */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">02 / Editorial Archive Theme</h2>
            <p style={{ fontSize: "12px", color: "var(--admin-text-muted)", margin: "0 0 16px 0" }}>
              Controls the per-project background tone rendered on the public exhibition page.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
              {THEMES.map((theme) => {
                const isSelected = formData.theme === theme.id;
                return (
                  <div
                    key={theme.id}
                    onClick={() => setFormData((prev) => ({ ...prev, theme: theme.id }))}
                    style={{
                      padding: "16px",
                      backgroundColor: "var(--admin-surface-sunken)",
                      border: isSelected ? "2px solid #D2AF42" : "1px solid var(--admin-border)",
                      borderRadius: "2px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      transition: "all 160ms ease",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "2px",
                        backgroundColor: theme.bg,
                        border: "1px solid rgba(0,0,0,0.2)",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--admin-text)" }}>
                        {theme.label} {isSelected && "✓"}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--admin-text-muted)" }}>{theme.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 3: PRIMARY & SECONDARY ASSETS */}
          <section className="photo-editor-section">
            <h2 className="editor-section-title">03 / Lead Exhibition Assets</h2>

            {/* Primary Cover */}
            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="editor-label">Primary Cover Photograph *</span>
                <button
                  type="button"
                  onClick={() =>
                    setPickerConfig({
                      isOpen: true,
                      multiple: false,
                      title: "Select Primary Cover Photo",
                      target: "primary",
                    })
                  }
                  className="photos-add-btn"
                  style={{ minHeight: "32px", padding: "4px 12px", fontSize: "11px" }}
                >
                  {primaryPhoto ? "Replace Primary" : "+ Choose Primary"}
                </button>
              </div>

              {primaryPhoto ? (
                <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "10px", backgroundColor: "var(--admin-surface-sunken)", border: "1px solid var(--admin-border)", borderRadius: "2px" }}>
                  <div style={{ position: "relative", width: "80px", height: "60px", backgroundColor: "#000", overflow: "hidden", borderRadius: "2px" }}>
                    <Image src={primaryPhoto.src} alt={primaryPhoto.title} fill style={{ objectFit: "cover" }} sizes="80px" />
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--admin-text)" }}>{primaryPhoto.title}</div>
                    <div style={{ fontFamily: "var(--admin-font-mono)", fontSize: "11px", color: "var(--admin-text-faint)" }}>{primaryPhoto.slug}</div>
                  </div>
                </div>
              ) : (
                <p style={{ color: "#ff7875", fontSize: "12px", margin: 0 }}>Primary cover photo is required.</p>
              )}
            </div>

            {/* Secondaries */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span className="editor-label">Secondary Highlights (2 photos)</span>
                <button
                  type="button"
                  onClick={() =>
                    setPickerConfig({
                      isOpen: true,
                      multiple: true,
                      title: "Select Secondary Photos",
                      target: "secondaries",
                    })
                  }
                  className="photos-add-btn"
                  style={{ minHeight: "32px", padding: "4px 12px", fontSize: "11px" }}
                >
                  Select Secondaries
                </button>
              </div>

              {secondaryPhotos.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {secondaryPhotos.map((p, idx) => (
                    <div key={p._id || idx} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", backgroundColor: "var(--admin-surface-sunken)", border: "1px solid var(--admin-border)", borderRadius: "2px" }}>
                      <div style={{ position: "relative", width: "50px", height: "50px", backgroundColor: "#000", overflow: "hidden", borderRadius: "2px" }}>
                        <Image src={p.src} alt={p.title} fill style={{ objectFit: "cover" }} sizes="50px" />
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--admin-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.title}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--admin-text-faint)", fontSize: "12px", margin: 0 }}>No secondary highlights selected.</p>
              )}
            </div>
          </section>

          {/* SECTION 4: STORY BLOCKS COMPOSER */}
          <section className="photo-editor-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 className="editor-section-title" style={{ borderBottom: "none", margin: 0, padding: 0 }}>
                  04 / Curatorial Story Blocks ({storyBlocks.length})
                </h2>
                <p style={{ fontSize: "12px", color: "var(--admin-text-muted)", margin: "4px 0 0 0" }}>
                  Compose narrative layouts supported by the public project exhibition page.
                </p>
              </div>

              {/* Add Block Toolbar */}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <button type="button" onClick={() => addBlock("asymmetric-duo")} className="bulk-action-btn">+ Duo</button>
                <button type="button" onClick={() => addBlock("full-width")} className="bulk-action-btn">+ Full-Width</button>
                <button type="button" onClick={() => addBlock("centered-portrait")} className="bulk-action-btn">+ Portrait</button>
                <button type="button" onClick={() => addBlock("image-text")} className="bulk-action-btn">+ Image + Text</button>
                <button type="button" onClick={() => addBlock("supporting-sequence")} className="bulk-action-btn">+ Sequence</button>
              </div>
            </div>

            {storyBlocks.length === 0 ? (
              <div className="photos-empty-state" style={{ padding: "32px 16px" }}>
                <span className="empty-icon" aria-hidden="true">◫</span>
                <h4 style={{ fontFamily: "var(--font-playfair)", fontSize: "16px", margin: "0 0 8px 0" }}>
                  No Story Blocks Composed
                </h4>
                <p style={{ fontSize: "13px", color: "var(--admin-text-muted)", margin: "0 0 16px 0" }}>
                  Add asymmetric duos, full-width photographs, or image-text pairings to tell this project's story.
                </p>
                <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                  <button type="button" onClick={() => addBlock("asymmetric-duo")} className="photos-add-btn">
                    + Add Asymmetric Duo
                  </button>
                  <button type="button" onClick={() => addBlock("full-width")} className="photos-add-btn">
                    + Add Full-Width Image
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {storyBlocks.map((block: any, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: "16px",
                      backgroundColor: "var(--admin-surface-sunken)",
                      border: "1px solid var(--admin-border)",
                      borderRadius: "2px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: "11px", fontWeight: 700, color: "var(--admin-accent-ochre)" }}>
                        #{idx + 1} — {block.type.toUpperCase()}
                      </span>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button type="button" onClick={() => moveBlock(idx, "up")} disabled={idx === 0} style={{ background: "none", border: "1px solid var(--admin-border)", color: "#fff", padding: "2px 6px", cursor: "pointer", opacity: idx === 0 ? 0.3 : 1 }}>↑</button>
                        <button type="button" onClick={() => moveBlock(idx, "down")} disabled={idx === storyBlocks.length - 1} style={{ background: "none", border: "1px solid var(--admin-border)", color: "#fff", padding: "2px 6px", cursor: "pointer", opacity: idx === storyBlocks.length - 1 ? 0.3 : 1 }}>↓</button>
                        <button type="button" onClick={() => removeBlock(idx)} style={{ background: "none", border: "1px solid rgba(255,107,107,0.3)", color: "#ff7875", padding: "2px 8px", cursor: "pointer" }}>✕ Remove</button>
                      </div>
                    </div>

                    {/* Block Fields */}
                    {block.type === "full-width" || block.type === "centered-portrait" ? (
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <button
                          type="button"
                          onClick={() => setPickerConfig({ isOpen: true, multiple: false, title: "Choose Photo for Block", target: { blockIndex: idx, slot: "image" } })}
                          className="bulk-action-btn published"
                        >
                          📷 {block.image?.src ? "Change Photo" : "Select Photo"}
                        </button>
                        {block.image?.src && (
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{ position: "relative", width: "40px", height: "40px", overflow: "hidden" }}>
                              <Image src={block.image.src} alt="thumb" fill style={{ objectFit: "cover" }} />
                            </div>
                            <span style={{ fontSize: "12px", color: "var(--admin-text)" }}>{block.image.title}</span>
                          </div>
                        )}
                      </div>
                    ) : null}

                    {block.type === "asymmetric-duo" || block.type === "asymmetric-reverse" ? (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                        <button
                          type="button"
                          onClick={() => setPickerConfig({ isOpen: true, multiple: false, title: "Dominant Image", target: { blockIndex: idx, slot: "dominant" } })}
                          className="bulk-action-btn published"
                        >
                          📷 Dominant: {block.dominant?.title || "Choose Photo"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPickerConfig({ isOpen: true, multiple: false, title: "Supporting Image", target: { blockIndex: idx, slot: "supporting" } })}
                          className="bulk-action-btn published"
                        >
                          📷 Supporting: {block.supporting?.title || "Choose Photo"}
                        </button>
                      </div>
                    ) : null}

                    {block.type === "image-text" || block.type === "image-text-reverse" ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => setPickerConfig({ isOpen: true, multiple: false, title: "Story Image", target: { blockIndex: idx, slot: "image" } })}
                          className="bulk-action-btn published"
                          style={{ alignSelf: "flex-start" }}
                        >
                          📷 {block.image?.src ? "Change Image" : "Select Image"} ({block.image?.title || "None"})
                        </button>
                        <textarea
                          value={block.text || ""}
                          onChange={(e) => updateBlockText(idx, e.target.value)}
                          className="editor-textarea"
                          style={{ minHeight: "60px" }}
                          placeholder="Editorial caption or reflection..."
                        />
                      </div>
                    ) : null}

                    {block.type === "supporting-sequence" ? (
                      <div>
                        <button
                          type="button"
                          onClick={() => setPickerConfig({ isOpen: true, multiple: true, title: "Sequence Images (2)", target: { blockIndex: idx, slot: "images" } })}
                          className="bulk-action-btn published"
                        >
                          📷 Select 2 Sequence Images
                        </button>
                        <span style={{ fontSize: "12px", color: "var(--admin-text-faint)", marginLeft: "12px" }}>
                          {Array.isArray(block.images) ? `${block.images.length} images selected` : "0 selected"}
                        </span>
                      </div>
                    ) : null}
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
                  ? "● Will appear on /work and /work/[slug]"
                  : "○ Private draft — accessible only in Editorial Studio"}
              </span>
            </div>

            <div className="editor-buttons-group">
              <Link href="/admin/projects" className="editor-cancel-btn">
                Cancel
              </Link>
              <button type="submit" disabled={isSubmitting} className="editor-submit-btn">
                {isSubmitting
                  ? "Saving Project..."
                  : isEditing
                  ? "Save Project Changes"
                  : "Curate Project"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* DANGER ZONE FOR EXISTING PROJECTS */}
      {isEditing && (
        <div className="editor-danger-zone">
          <div>
            <h4 className="danger-info-title">Delete Project</h4>
            <p className="danger-info-desc">
              Permanently remove this curated project body of work. Photographs in your library will remain intact.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting || isDeleting}
            className="danger-delete-btn"
          >
            {isDeleting ? "Deleting Project..." : "Delete Project"}
          </button>
        </div>
      )}

      {/* REUSABLE MEDIA PICKER MODAL */}
      <MediaPickerModal
        isOpen={pickerConfig.isOpen}
        onClose={() => setPickerConfig((prev) => ({ ...prev, isOpen: false }))}
        onSelect={handleMediaPickerSelect}
        multiple={pickerConfig.multiple}
        title={pickerConfig.title}
      />
    </div>
  );
}

