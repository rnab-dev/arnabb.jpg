"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Trail, Photo } from "../../../types";
import RouteTheme from "../../../components/theme/RouteTheme";
import Footer from "../../../components/navigation/Footer";
import "./trail-page.css";

interface Props {
  trail: Trail;
  photos: Photo[];
  coverPhoto: Photo | null;
  nextTrail?: Trail | null;
}

export default function TrailClient({ trail, photos, coverPhoto, nextTrail }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text Staggers on entry (safely guarded against empty node lists)
      const revealUps = mainRef.current?.querySelectorAll(".reveal-up");
      if (revealUps && revealUps.length > 0) {
        gsap.fromTo(
          revealUps,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: "power3.out",
            delay: 0.05,
          }
        );
      }

      // Scroll-triggered reveals for narrative sections
      gsap.utils.toArray<HTMLElement>(".trail-section").forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sec,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      // Clip Reveal Images
      const images = mainRef.current?.querySelectorAll<HTMLElement>(".reveal-clip") || [];
      images.forEach((imgWrap) => {
        const img = imgWrap.querySelector("img");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: imgWrap,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });

        tl.fromTo(
          imgWrap,
          { clipPath: "inset(12% 0% 12% 0%)", opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 1.3,
            ease: "power3.inOut",
          }
        );

        if (img) {
          tl.fromTo(
            img,
            { scale: 1.06 },
            { scale: 1, duration: 1.3, ease: "power3.inOut" },
            "<"
          );
        }
      });
    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, [trail, photos]);

  // Photographs with personal notes for field diary section
  const photosWithNotes = photos.filter((p) => Boolean(p.photographerNote));

  // Determine if field notes exist
  const hasFieldNotes = Boolean(
    trail.howToGetThere ||
    trail.gettingAround ||
    trail.days ||
    trail.photographyNotes ||
    (trail.favouriteSpots && trail.favouriteSpots.length > 0)
  );

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="trail-page" ref={mainRef}>
        <div className="editorial-container">
          <div className="editorial-grid">

            {/* ─── 1. BREADCRUMB & BACK ─── */}
            <div className="trail-top-nav reveal-up">
              <Link href="/trails" className="trail-back-link">
                <span className="trail-back-arrow" aria-hidden="true">←</span>
                <span>ALL TRAILS</span>
              </Link>
              <span className="editorial-meta">EXPEDITION ARCHIVE</span>
            </div>

            {/* ─── 2. OPENING MASTHEAD ─── */}
            <header className="trail-page-header">
              <div className="trail-page-header__meta reveal-up">
                <span className="editorial-meta">
                  TRAIL {trail.id.includes("-") ? trail.id.split("-")[1].toUpperCase() : trail.id.toUpperCase()}
                </span>
                {photos.length > 0 && (
                  <span className="editorial-meta">
                    {photos.length} PHOTOGRAPH{photos.length > 1 ? "S" : ""}
                  </span>
                )}
              </div>

              <h1 className="trail-page-title editorial-title reveal-up">
                {trail.name}
              </h1>

              <div className="trail-page-meta-row reveal-up">
                {trail.location && (
                  <span className="editorial-meta">
                    {trail.location}{trail.country ? `, ${trail.country}` : ""}
                  </span>
                )}
                {trail.date && <span className="editorial-meta">{trail.date}</span>}
                {trail.days && <span className="editorial-meta">{trail.days} DAYS ON LOCATION</span>}
              </div>
            </header>

            {/* ─── 3. HERO PHOTOGRAPH ─── */}
            {coverPhoto && (
              <div className="trail-hero-container">
                <div
                  className="trail-hero-wrap reveal-clip"
                  data-orientation={coverPhoto.orientation || "landscape"}
                >
                  <Image
                    src={coverPhoto.src}
                    alt={coverPhoto.alt || trail.name}
                    fill
                    priority
                    sizes="100vw"
                    className="trail-hero-image"
                  />
                </div>
                {coverPhoto.shortCaption && (
                  <p className="trail-hero-caption editorial-meta reveal-up">
                    {coverPhoto.shortCaption}
                  </p>
                )}
              </div>
            )}

            {/* ─── 4. EDITORIAL INTRO ─── */}
            {trail.shortDescription && (
              <div className="trail-intro reveal-up">
                <p className="trail-intro__lead editorial-body">
                  {trail.shortDescription}
                </p>
              </div>
            )}

            {/* ─── 5. THE JOURNEY (NARRATIVE / DIARY) ─── */}
            {trail.diary && (
              <section className="trail-section trail-journey">
                <div className="trail-section-header">
                  <span className="editorial-meta">01 / FIELD RECORD</span>
                  <div className="trail-section-divider" />
                </div>
                <h2 className="editorial-headline trail-section-title">The Journey</h2>
                <div className="trail-journey-content">
                  <p className="editorial-body trail-diary-text">{trail.diary}</p>
                </div>
              </section>
            )}

            {/* ─── 6. CURATED PHOTOGRAPHIC SEQUENCE ─── */}
            {photos.length > 0 && (
              <section className="trail-section trail-photographs">
                <div className="trail-section-header">
                  <span className="editorial-meta">02 / VISUAL ARCHIVE</span>
                  <div className="trail-section-divider" />
                </div>
                <h2 className="editorial-headline trail-section-title">Photographic Sequence</h2>

                <div className="photo-sequence">
                  {photos.map((photo, index) => {
                    const photoNum = (index + 1).toString().padStart(2, "0");
                    // Compose an editorial visual rhythm
                    let layoutClass = "photo-block--medium";
                    if (index % 4 === 0) {
                      layoutClass = "photo-block--hero";
                    } else if (index % 4 === 1) {
                      layoutClass = "photo-block--left";
                    } else if (index % 4 === 2) {
                      layoutClass = "photo-block--right";
                    } else {
                      layoutClass = "photo-block--center";
                    }

                    return (
                      <article className={`photo-block ${layoutClass}`} key={photo.id}>
                        <div className="photo-block-meta">
                          <span className="editorial-meta">
                            {photoNum} {photo.category && photo.category[0] ? `/ ${photo.category[0]}` : ""}
                          </span>
                          <span className="editorial-meta">{photo.title}</span>
                          {photo.year && <span className="editorial-meta">{photo.year}</span>}
                        </div>

                        <div
                          className="photo-block-image-wrap reveal-clip"
                          data-orientation={photo.orientation || "landscape"}
                        >
                          <Image
                            src={photo.src}
                            alt={photo.alt || photo.title}
                            fill
                            sizes={
                              layoutClass === "photo-block--hero"
                                ? "100vw"
                                : "(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 55vw"
                            }
                            className="photo-block-image"
                          />
                        </div>

                        {(photo.shortCaption || photo.photographerNote) && (
                          <div className="photo-block-caption-wrap">
                            {photo.shortCaption && (
                              <p className="photo-block-caption editorial-meta">
                                {photo.shortCaption}
                              </p>
                            )}
                            {photo.photographerNote && (
                              <p className="photo-block-note editorial-body">
                                &ldquo;{photo.photographerNote}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ─── 7. FIELD NOTES & PRACTICALITIES ─── */}
            {hasFieldNotes && (
              <section className="trail-section trail-field-notes">
                <div className="trail-section-header">
                  <span className="editorial-meta">03 / EXPEDITION NOTES</span>
                  <div className="trail-section-divider" />
                </div>
                <h2 className="editorial-headline trail-section-title">Field Notes &amp; Logistics</h2>

                <div className="field-notes-grid">
                  {trail.days && (
                    <div className="field-note-card">
                      <span className="editorial-meta field-note-label">DURATION</span>
                      <p className="editorial-body field-note-body">{trail.days} Days in the Field</p>
                    </div>
                  )}

                  {trail.howToGetThere && (
                    <div className="field-note-card">
                      <span className="editorial-meta field-note-label">ACCESS &amp; ARRIVAL</span>
                      <p className="editorial-body field-note-body">{trail.howToGetThere}</p>
                    </div>
                  )}

                  {trail.gettingAround && (
                    <div className="field-note-card">
                      <span className="editorial-meta field-note-label">LOCAL TRANSIT</span>
                      <p className="editorial-body field-note-body">{trail.gettingAround}</p>
                    </div>
                  )}

                  {trail.photographyNotes && (
                    <div className="field-note-card">
                      <span className="editorial-meta field-note-label">PHOTOGRAPHY &amp; LIGHT</span>
                      <p className="editorial-body field-note-body">{trail.photographyNotes}</p>
                    </div>
                  )}

                  {trail.favouriteSpots && trail.favouriteSpots.length > 0 && (
                    <div className="field-note-card field-note-card--full">
                      <span className="editorial-meta field-note-label">NOTABLE VANTAGE POINTS</span>
                      <ol className="field-note-list editorial-body">
                        {trail.favouriteSpots.map((spot, i) => (
                          <li key={i}>
                            <span className="field-note-spot-num">
                              {(i + 1).toString().padStart(2, "0")}
                            </span>
                            <span>{spot}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ─── 8. FIELD DIARY / OBSERVATIONS ─── */}
            {photosWithNotes.length > 0 && (
              <section className="trail-section trail-observations">
                <div className="trail-section-header">
                  <span className="editorial-meta">04 / DIARY EXCERPTS</span>
                  <div className="trail-section-divider" />
                </div>
                <h2 className="editorial-headline trail-section-title">Field Observations</h2>

                <div className="observations-list">
                  {photosWithNotes.map((photo, index) => (
                    <div className="observation-item" key={`obs-${photo.id}`}>
                      <div className="observation-meta">
                        <span className="editorial-meta">
                          ENTRY {(index + 1).toString().padStart(2, "0")}
                        </span>
                        <span className="editorial-meta">{photo.title}</span>
                      </div>
                      <blockquote className="observation-quote editorial-body">
                        &ldquo;{photo.photographerNote}&rdquo;
                      </blockquote>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ─── 9. CLOSING & ADJACENT TRAIL ─── */}
            <footer className="trail-page-footer">
              <div className="trail-section-divider" />

              <div className="trail-footer-nav">
                <Link href="/trails" className="trail-footer-back">
                  <span className="trail-back-arrow" aria-hidden="true">←</span>
                  <span>BACK TO ALL TRAILS</span>
                </Link>

                {nextTrail && (
                  <Link href={`/trails/${nextTrail.slug}`} className="trail-footer-next">
                    <span className="editorial-meta">NEXT EXPEDITION</span>
                    <span className="trail-next-title">{nextTrail.name}</span>
                    <span className="trail-action-arrow" aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </footer>

          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
