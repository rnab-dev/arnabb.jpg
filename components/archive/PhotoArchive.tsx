// components/archive/PhotoArchive.tsx
"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, THEME_BG, Project } from "../../lib/data/projects";
import "./photo-archive.css";

// ─── Component ─────────────────────────────────────────────────────────────
const categories = ["ALL", "PEOPLE", "PLACES", "DETAILS", "NATURE", "STREET"];

export default function PhotoArchive() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const entries =
        sectionRef.current?.querySelectorAll<HTMLElement>(".project-entry");

      // ── A. Per-entry reveal timelines (text first, images follow) ──────────
      entries?.forEach((entry) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: entry,
            start: "top 80%", // slightly earlier start so the animation breathes
            toggleActions: "play none none none",
          },
          defaults: { ease: "power3.out" },
        });

        // 1. Label / Tab
        tl.fromTo(
          entry.querySelector(".entry-tab"),
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.8 }
        );

        // 2. Title (slow, graceful entrance)
        tl.fromTo(
          entry.querySelector(".entry-title"),
          { opacity: 0, y: 25, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "power2.out" },
          "-=0.5"
        );

        // 3. Meta block
        tl.fromTo(
          entry.querySelector(".entry-meta"),
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.8 },
          "-=0.9"
        );

        // 4. Tags and Divider Rule
        tl.fromTo(
          [entry.querySelector(".entry-tags"), entry.querySelector(".entry-rule")],
          { opacity: 0 },
          { opacity: 1, duration: 0.8, ease: "none" },
          "-=0.6"
        );

        // 5. Description
        tl.fromTo(
          entry.querySelector(".entry-description"),
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.9 },
          "-=0.4"
        );

        // 6. Primary Image Choreography (Clip reveal + scale)
        const primaryWrap = entry.querySelector(".primary-image-wrap");
        const primaryImage = entry.querySelector(".primary-image");
        
        tl.fromTo(
          primaryWrap,
          { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.5, ease: "power3.inOut" },
          "-=0.5"
        );
        tl.fromTo(
          primaryImage,
          { scale: 1.05 },
          { scale: 1, duration: 1.5, ease: "power3.inOut" },
          "<"
        );

        // 7. Primary Meta
        tl.fromTo(
          entry.querySelector(".primary-meta"),
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: "none" },
          "-=0.4"
        );

        // 8. Secondary Images (Staggered clip reveal + scale)
        const secondaryWraps = entry.querySelectorAll(".secondary-image-wrap");
        const secondaryImages = entry.querySelectorAll(".secondary-image");

        tl.fromTo(
          secondaryWraps,
          { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.3, ease: "power3.inOut", stagger: 0.15 },
          "-=1.1"
        );
        tl.fromTo(
          secondaryImages,
          { scale: 1.05 },
          { scale: 1, duration: 1.3, ease: "power3.inOut", stagger: 0.15 },
          "<"
        );

        // 9. Secondary Meta
        const secondaryMetas = entry.querySelectorAll(".secondary-meta");
        tl.fromTo(
          secondaryMetas,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, stagger: 0.15, ease: "none" },
          "-=0.6"
        );
      });

      // ── B. Navigation color transitions ──────────────────────────────────────
      // The panels are now physically stacked with their own background colors.
      // We only use ScrollTrigger to update the global nav color variable when a 
      // section hits the top of the viewport.
      entries?.forEach((entry, index) => {
        const theme = (entry.dataset.theme ?? "ivory") as Project["theme"];
        const prevEntry = index > 0 ? entries[index - 1] : null;
        const prevTheme = prevEntry
          ? ((prevEntry.dataset.theme ?? "ivory") as Project["theme"])
          : null;

        ScrollTrigger.create({
          trigger: entry,
          start: "top top", // When this entry hits the top of the viewport
          onEnter: () => {
            const textColor = theme === "black" ? "#f3f1eb" : "#111111";
            gsap.to(document.body, {
              "--nav-color": textColor,
              duration: 0.5,
              ease: "power2.inOut",
            });
          },
          onLeaveBack: () => {
            // When scrolling back up, restore previous nav color
            const prevTextColor = prevTheme === "black" ? "#f3f1eb" : "#111111";
            gsap.to(document.body, {
              "--nav-color": prevTextColor,
              duration: 0.5,
              ease: "power2.inOut",
            });
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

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
          <div className="entry-tags" aria-label="Tags">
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
                  priority={project.id === 1}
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
              {project.secondaries.map((img, i) => (
                <div className="secondary-item" key={i}>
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
