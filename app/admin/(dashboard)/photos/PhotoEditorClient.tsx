"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPhotoAction, updatePhotoAction, deletePhotoAction, PhotoReference } from "./actions";
import "./photos.css";

interface PhotoEditorClientProps {
  initialPhoto?: any;
  initialReferences?: PhotoReference[];
}

export default function PhotoEditorClient({ initialPhoto, initialReferences = [] }: PhotoEditorClientProps) {
  const router = useRouter();
  
  const isEditing = !!initialPhoto;
  
  const [formData, setFormData] = useState({
    title: initialPhoto?.title || "",
    slug: initialPhoto?.slug || "",
    alt: initialPhoto?.alt || "",
    year: initialPhoto?.year || new Date().getFullYear().toString(),
    orientation: initialPhoto?.orientation || "landscape",
    description: initialPhoto?.description || "",
    shortCaption: initialPhoto?.shortCaption || "",
    category: initialPhoto?.category?.join(", ") || "",
    tags: initialPhoto?.tags?.join(", ") || "",
    location: initialPhoto?.location || "",
    country: initialPhoto?.country || "",
    featured: initialPhoto?.featured || false,
    status: initialPhoto?.status || "DRAFT",
    photographerNote: initialPhoto?.photographerNote || "",
    sortOrder: initialPhoto?.sortOrder || 0,
    projectId: initialPhoto?.projectId || "",
    trailId: initialPhoto?.trailId || "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPhoto?.src || null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // Auto-generate slug from title if it's a new photo and slug hasn't been manually edited
    if (name === "title" && !isEditing && formData.slug === formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')) {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      let cloudinaryData = null;

      if (selectedFile) {
        // Upload to Cloudinary first
        const uploadForm = new FormData();
        uploadForm.append("file", selectedFile);
        
        const uploadRes = await fetch("/api/admin/upload", {
          method: "POST",
          body: uploadForm,
        });

        const uploadResult = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadResult.error || "Image upload failed.");
        }
        cloudinaryData = uploadResult;
      } else if (!isEditing) {
        throw new Error("An image is required for new photos.");
      }

      // Prepare final data payload
      const finalData = {
        ...formData,
        ...(isEditing && initialPhoto.updatedAt ? { updatedAt: initialPhoto.updatedAt } : {}),
        category: formData.category.split(",").map((c: string) => c.trim()).filter(Boolean),
        tags: formData.tags.split(",").map((t: string) => t.trim()).filter(Boolean),
      };

      if (cloudinaryData) {
        Object.assign(finalData, {
          filename: cloudinaryData.public_id,
          src: cloudinaryData.secure_url,
          width: cloudinaryData.width,
          height: cloudinaryData.height,
        });
      }

      const res = isEditing
        ? await updatePhotoAction(initialPhoto._id, finalData)
        : await createPhotoAction(finalData);

      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/photos");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (initialReferences.length > 0) {
      const refList = initialReferences.map((r) => `${r.type}: ${r.title}`).join(", ");
      setError(`Remove this photograph from ${refList} before deleting it.`);
      return;
    }

    if (!window.confirm("Check whether this photograph can be removed? Original assets are retained; permanent deletion is currently disabled.")) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const res = await deletePhotoAction(initialPhoto._id);
      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/admin/photos");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during deletion.");
      setIsDeleting(false);
    }
  };

  return (
    <div className="photo-editor-container">
      <header className="photo-editor-header">
        <Link href="/admin/photos" className="photo-editor-back-link">
          ← Back to Photographs
        </Link>
        <h1 className="photo-editor-title">
          {isEditing ? `Edit: ${initialPhoto.title || "Photo"}` : "Add New Photograph"}
        </h1>
      </header>

      {/* References Alert */}
      {isEditing && initialReferences.length > 0 && (
        <div className="editor-references-box">
          <h3 className="editor-references-title">
            <span aria-hidden="true">ℹ</span> Linked in Collections ({initialReferences.length})
          </h3>
          <div className="editor-references-list">
            {initialReferences.map((ref) => (
              <span key={`${ref.type}-${ref.id}`} className="editor-ref-pill">
                <span className="editor-ref-type">[{ref.type}]</span>
                <span>{ref.title}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="photo-editor-error" role="alert">
          {error}
        </div>
      )}

      {!isEditing && <p role="status">New uploads are saved as drafts. Publish after reviewing metadata.</p>}
      <form onSubmit={handleSubmit} className="photo-editor-form">
        
        {/* IMAGE UPLOAD SECTION */}
        <section className="photo-editor-section">
          <h2 className="editor-section-title">Image Asset</h2>
          
          <div className="editor-file-dropzone">
            <div className="editor-file-controls">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isSubmitting}
                className="editor-file-input"
                id="photo-file-upload"
              />
              <p className="editor-file-hint">
                Select a high-resolution image file. Supported formats: JPG, PNG, WEBP. Maximum file size: 15MB.
                {isEditing && " Leave empty to preserve current image asset."}
              </p>
            </div>
            
            {previewUrl && (
              <div className="editor-preview-container">
                <Image src={previewUrl} alt="Preview" fill style={{ objectFit: "contain" }} sizes="200px" />
              </div>
            )}
          </div>
        </section>

        {/* METADATA SECTION */}
        <section className="photo-editor-section">
          <h2 className="editor-section-title">Essential Metadata</h2>
          <div className="editor-fields-grid">
            <div className="editor-field">
              <label htmlFor="title" className="editor-label">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input"
              />
            </div>

            <div className="editor-field">
              <label htmlFor="slug" className="editor-label">Slug * (Unique Identifier)</label>
              <input
                type="text"
                id="slug"
                name="slug"
                required
                value={formData.slug}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input mono"
              />
            </div>

            <div className="editor-field">
              <label htmlFor="alt" className="editor-label">Alt Text *</label>
              <input
                type="text"
                id="alt"
                name="alt"
                required
                value={formData.alt}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input"
              />
            </div>

            <div className="editor-field">
              <label htmlFor="year" className="editor-label">Year *</label>
              <input
                type="text"
                id="year"
                name="year"
                required
                value={formData.year}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input mono"
              />
            </div>
            
            <div className="editor-field">
              <label htmlFor="category" className="editor-label">Categories (Comma Separated) *</label>
              <input
                type="text"
                id="category"
                name="category"
                required
                value={formData.category}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input"
                placeholder="e.g. NATURE, ARCHITECTURE"
              />
            </div>

            <div className="editor-field">
              <label htmlFor="tags" className="editor-label">Tags (Comma Separated) *</label>
              <input
                type="text"
                id="tags"
                name="tags"
                required
                value={formData.tags}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input"
                placeholder="e.g. mountains, sunrise, light"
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
              />
            </div>
            
            <div className="editor-field">
              <label htmlFor="orientation" className="editor-label">Orientation *</label>
              <select
                id="orientation"
                name="orientation"
                value={formData.orientation}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-select"
              >
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
                <option value="portrait-tall">Portrait Tall</option>
              </select>
            </div>
            
            <div className="editor-field">
              <label htmlFor="sortOrder" className="editor-label">Sort Order</label>
              <input
                type="number"
                id="sortOrder"
                name="sortOrder"
                value={formData.sortOrder}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input mono"
              />
            </div>
          </div>
        </section>

        {/* LONG TEXT SECTION */}
        <section className="photo-editor-section">
          <h2 className="editor-section-title">Narrative & Notes</h2>
          <div className="editor-fields-grid">
            <div className="editor-field full-width">
              <label htmlFor="shortCaption" className="editor-label">Short Caption</label>
              <input
                type="text"
                id="shortCaption"
                name="shortCaption"
                value={formData.shortCaption}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input"
              />
            </div>

            <div className="editor-field full-width">
              <label htmlFor="description" className="editor-label">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-textarea"
              />
            </div>

            <div className="editor-field full-width">
              <label htmlFor="photographerNote" className="editor-label">Photographer's Field Note</label>
              <textarea
                id="photographerNote"
                name="photographerNote"
                value={formData.photographerNote}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-textarea"
              />
            </div>
          </div>
        </section>

        {/* REFERENCES SECTION */}
        <section className="photo-editor-section">
          <h2 className="editor-section-title">Collection Associations</h2>
          <div className="editor-fields-grid">
            <div className="editor-field">
              <label htmlFor="projectId" className="editor-label">Project ID (MongoDB ObjectId)</label>
              <input
                type="text"
                id="projectId"
                name="projectId"
                value={formData.projectId}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input mono"
                placeholder="Optional ObjectId"
              />
            </div>
            <div className="editor-field">
              <label htmlFor="trailId" className="editor-label">Trail ID (MongoDB ObjectId)</label>
              <input
                type="text"
                id="trailId"
                name="trailId"
                value={formData.trailId}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-input mono"
                placeholder="Optional ObjectId"
              />
            </div>
          </div>
        </section>

        {/* SETTINGS SECTION */}
        <div className="editor-actions-bar">
          <div className="editor-status-controls">
            <div className="editor-field" style={{ minWidth: "150px" }}>
              <label htmlFor="status" className="editor-label">Status</label>
              <select
                name="status"
                id="status"
                value={formData.status}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="editor-select"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <label htmlFor="featured" className="editor-checkbox-label">
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={formData.featured}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              <span>Feature in Curated Highlight</span>
            </label>
          </div>

          <div className="editor-buttons-group">
            <Link href="/admin/photos" className="editor-cancel-btn">
              Cancel
            </Link>
            <button type="submit" disabled={isSubmitting} className="editor-submit-btn">
              {isSubmitting ? "Saving Asset..." : isEditing ? "Save Changes" : "Save Photograph"}
            </button>
          </div>
        </div>

      </form>

      {/* DANGER ZONE FOR EXISTING PHOTOS */}
      {isEditing && (
        <div className="editor-danger-zone">
          <div>
            <h4 className="danger-info-title">Danger Zone</h4>
            <p className="danger-info-desc">
              Permanently remove this photo record and its corresponding Cloudinary image asset.
            </p>
          </div>
          <button 
            type="button" 
            onClick={handleDelete}
            disabled={isSubmitting || isDeleting}
            className="danger-delete-btn"
          >
            {isDeleting ? "Deleting Asset..." : "Delete Photograph"}
          </button>
        </div>
      )}
    </div>
  );
}
