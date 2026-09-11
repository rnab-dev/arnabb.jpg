"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPhotoAction, updatePhotoAction, deletePhotoAction } from "./actions";

export default function PhotoEditorClient({ initialPhoto }: { initialPhoto?: any }) {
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
        category: formData.category.split(",").map((c: string) => c.trim()).filter(Boolean),
        tags: formData.tags.split(",").map((t: string) => t.trim()).filter(Boolean),
      };

      if (cloudinaryData) {
        Object.assign(finalData, {
          src: cloudinaryData.secure_url,
          filename: cloudinaryData.public_id,
          width: cloudinaryData.width,
          height: cloudinaryData.height,
        });
      }

      let res;
      if (isEditing) {
        res = await updatePhotoAction(initialPhoto._id, finalData);
      } else {
        res = await createPhotoAction(finalData);
      }

      if (res.error) {
        throw new Error(res.error);
      }

      if (res.warning) {
        console.warn(res.warning);
      }

      router.push("/admin/photos");
      router.refresh();
      
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing) return;
    if (!confirm("Are you sure you want to completely delete this photo and its Cloudinary asset? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    setError(null);

    try {
      const res = await deletePhotoAction(initialPhoto._id);
      if (res.error) {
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
    <div style={{ maxWidth: "800px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1 className="admin-dashboard-title">{isEditing ? "Edit Photo" : "Add New Photo"}</h1>
      </div>

      {error && (
        <div style={{ padding: "1rem", backgroundColor: "#fff0f0", color: "#cf1322", borderLeft: "4px solid #ff4d4f", marginBottom: "2rem" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        
        {/* IMAGE UPLOAD SECTION */}
        <section style={{ padding: "2rem", backgroundColor: "#f9f9f9", border: "1px solid #e5e5e5" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "1rem" }}>Image Asset</h2>
          
          <div style={{ display: "flex", gap: "2rem" }}>
            <div style={{ flex: 1 }}>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isSubmitting}
                style={{ marginBottom: "1rem" }}
              />
              <p style={{ fontSize: "12px", color: "#737373" }}>
                Select a new image. Supported formats: JPG, PNG, WEBP. Max size: 15MB.
                {isEditing && " Leave empty to keep the existing image."}
              </p>
            </div>
            
            {previewUrl && (
              <div style={{ width: "200px", height: "200px", position: "relative", backgroundColor: "#e5e5e5" }}>
                <Image src={previewUrl} alt="Preview" fill style={{ objectFit: "contain" }} sizes="200px" />
              </div>
            )}
          </div>
        </section>

        {/* METADATA SECTION */}
        <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Title *</label>
            <input type="text" name="title" required value={formData.title} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Slug * (Must be unique)</label>
            <input type="text" name="slug" required value={formData.slug} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc", fontFamily: "monospace" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Alt Text *</label>
            <input type="text" name="alt" required value={formData.alt} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Year *</label>
            <input type="text" name="year" required value={formData.year} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Categories (comma separated) *</label>
            <input type="text" name="category" required value={formData.category} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} placeholder="e.g. NATURE, PLACES" />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Tags (comma separated) *</label>
            <input type="text" name="tags" required value={formData.tags} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} placeholder="e.g. mountains, snow" />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Country</label>
            <input type="text" name="country" value={formData.country} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Orientation *</label>
            <select name="orientation" value={formData.orientation} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }}>
              <option value="landscape">Landscape</option>
              <option value="portrait">Portrait</option>
              <option value="portrait-tall">Portrait Tall</option>
            </select>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Sort Order</label>
            <input type="number" name="sortOrder" value={formData.sortOrder} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>
        </section>

        {/* LONG TEXT SECTION */}
        <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Short Caption</label>
            <input type="text" name="shortCaption" value={formData.shortCaption} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Description</label>
            <textarea name="description" value={formData.description} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc", minHeight: "100px" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Photographer Note</label>
            <textarea name="photographerNote" value={formData.photographerNote} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc", minHeight: "80px" }} />
          </div>
        </section>

        {/* REFERENCES SECTION */}
        <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", padding: "1.5rem", backgroundColor: "#f9f9f9", border: "1px solid #e5e5e5" }}>
           <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Project ID (MongoDB ObjectId)</label>
            <input type="text" name="projectId" value={formData.projectId} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc", fontFamily: "monospace" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500 }}>Trail ID (MongoDB ObjectId)</label>
            <input type="text" name="trailId" value={formData.trailId} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", border: "1px solid #ccc", fontFamily: "monospace" }} />
          </div>
        </section>

        {/* SETTINGS SECTION */}
        <section style={{ display: "flex", justifyContent: "space-between", padding: "1.5rem", backgroundColor: "#1a1a1a", color: "white" }}>
          <div style={{ display: "flex", gap: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <label htmlFor="status" style={{ fontSize: "12px", fontWeight: 500 }}>Status</label>
              <select name="status" id="status" value={formData.status} onChange={handleInputChange} disabled={isSubmitting} style={{ padding: "0.5rem", backgroundColor: "#333", color: "white", border: "none" }}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input type="checkbox" id="featured" name="featured" checked={formData.featured} onChange={handleInputChange} disabled={isSubmitting} />
              <label htmlFor="featured" style={{ fontSize: "12px", fontWeight: 500 }}>Featured Photo</label>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Link href="/admin/photos" style={{ padding: "0.5rem 1rem", backgroundColor: "transparent", color: "white", border: "1px solid white", textDecoration: "none", fontSize: "14px", display: "flex", alignItems: "center" }}>
              Cancel
            </Link>
            <button type="submit" disabled={isSubmitting} style={{ padding: "0.5rem 1.5rem", backgroundColor: "white", color: "#1a1a1a", border: "none", fontSize: "14px", fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer" }}>
              {isSubmitting ? "Saving..." : "Save Photo"}
            </button>
          </div>
        </section>

      </form>

      {isEditing && (
        <div style={{ marginTop: "4rem", paddingTop: "2rem", borderTop: "1px solid #ffcccc", textAlign: "right" }}>
          <button 
            type="button" 
            onClick={handleDelete}
            disabled={isSubmitting || isDeleting}
            style={{ padding: "0.5rem 1rem", backgroundColor: "#fff0f0", color: "#cf1322", border: "1px solid #ffa39e", cursor: "pointer", fontSize: "14px" }}
          >
            {isDeleting ? "Deleting..." : "Danger: Delete Photo & Image"}
          </button>
        </div>
      )}
    </div>
  );
}
