// components/archive/PhotoArchive.tsx
"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { projects, THEME_BG } from "../../lib/data/projects";
import "./photo-archive.css";

// ─── Component ─────────────────────────────────────────────────────────────
const categories = ["ALL", "PEOPLE", "PLACES", "DETAILS", "NATURE", "STREET"];

export default function PhotoArchive() {
  const sectionRef = useRef<HTMLElement>(null);


  return (
    <section
      className="photo-archive"
      ref={sectionRef}
      aria-label="Photographic archive"
    >
      {/* ── Category navigation ── */}
      <nav className="archive-nav" aria-label="Filter by category">
        {categories.map((cat) => (
          <span
            key={cat}
            className={`archive-nav-item${cat === "ALL" ? " active" : ""}`}
          >
            {cat}
          </span>
        ))}
      </nav>

      {/* ── Project entries ── */}
      {projects.map((project) => (
        <article
          className="project-entry"
          key={project.id}
          data-theme={project.theme}
          style={{ "--theme-bg": THEME_BG[project.theme] } as React.CSSProperties}
        >
          {/* Overlapping shaped tab */}
          <div className="entry-tab">{project.label}</div>

          {/* Header: title left, meta right */}
          <div className="entry-header">
            <div className="entry-title-block">
              <h2 className="entry-title">{project.title}</h2>
            </div>
            <div className="entry-meta">
              <strong>{project.year}</strong>
              <span>{project.category} WORKS</span>
              <span>{project.location}</span>
            </div>
          </div>

          {/* Tags row */}
          <div className="entry-tags">
            {project.tags.map((tag) => (
              <span className="entry-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>

          {/* Dotted divider */}
          <hr className="entry-rule" />

          {/* Three-column content */}
          <div className="entry-content">
            {/* LEFT: description */}
            <div className="entry-description">
              <p>{project.description}</p>
              <Link href={`/work/${project.slug}`} className="entry-view" aria-label="View project">
                VIEW PROJECT&nbsp;→
              </Link>
            </div>

            {/* CENTER: primary dominant photograph */}
            <div className="entry-primary">
              <div
                className="primary-image-wrap"
                data-orientation={project.primary.orientation}
              >
                <Image
                  src={project.primary.src}
                  alt={project.primary.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 52vw"
                  className="primary-image"
                  style={{ objectFit: "cover", objectPosition: "center" }}
                />
              </div>
              <div className="primary-meta">
                <span className="meta-id">
                  {String(project.id).padStart(2, "0")}
                </span>
                <span className="meta-title">{project.primary.title}</span>
                <span className="meta-loc">{project.primary.location}</span>
                <span className="meta-yr">{project.primary.year}</span>
              </div>
            </div>

            {/* RIGHT: two supporting photographs stacked */}
            <div className="entry-secondaries">
              {project.secondaries.map((img) => (
                <div className="secondary-item" key={img.id}>
                  <div
                    className="secondary-image-wrap"
                    data-orientation={img.orientation}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 30vw, 22vw"
                      className="secondary-image"
                      style={{ objectFit: "cover", objectPosition: "center" }}
                    />
                  </div>
                  <div className="secondary-meta">
                    <span>{img.title}</span>
                    <span className="sep">·</span>
                    <span>{img.year}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
