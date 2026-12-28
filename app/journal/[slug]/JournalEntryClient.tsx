"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JournalEntry, Photo, Trail } from "../../../types";
import RouteTheme from "../../../components/theme/RouteTheme";
import Footer from "../../../components/navigation/Footer";
import "./journal-page.css";

interface Props {
  entry: JournalEntry;
  coverPhoto: Photo | null;
  trail: Trail | null;
  relatedPhotos: Photo[];
  moreEntries: JournalEntry[];
}

function calculateReadingTime(bodyText: string): string {
  if (!bodyText) return "";
  const words = bodyText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} MIN READ`;
}

export default function JournalEntryClient({
  entry,
  coverPhoto,
  trail,
  relatedPhotos,
  moreEntries,
}: Props) {
  const mainRef = useRef<HTMLElement>(null);
  const readingTime = entry.body ? calculateReadingTime(entry.body) : "";

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text on load (safely guarded against empty node lists)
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

      // Scroll-triggered reveals for body sections
      gsap.utils.toArray<HTMLElement>(".journal-article-section").forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0, y: 28 },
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
  }, [entry]);

  // Structured body paragraph rendering
  const renderBodyContent = (rawBody: string) => {
    const blocks = rawBody.split(/\n\s*\n/).filter((b) => b.trim().length > 0);

    return blocks.map((block, index) => {
      const trimmed = block.trim();

      // Heading 2
      if (trimmed.startsWith("## ")) {
        return (
          <h2 key={index} className="journal-body-subheading editorial-headline">
            {trimmed.replace(/^##\s+/, "")}
          </h2>
        );
      }

      // Heading 3
      if (trimmed.startsWith("### ")) {
        return (
          <h3 key={index} className="journal-body-subheading-minor">
            {trimmed.replace(/^###\s+/, "")}
          </h3>
        );
      }

      // Blockquote
      if (trimmed.startsWith("> ")) {
        return (
          <blockquote key={index} className="journal-body-blockquote editorial-body">
            {trimmed.replace(/^>\s+/, "")}
          </blockquote>
        );
      }

      // Horizontal Rule
      if (trimmed === "---") {
        return <hr key={index} className="journal-body-rule" />;
      }

      // Standard Paragraph
      return (
        <p
          key={index}
          className={`journal-body-paragraph editorial-body ${
            index === 0 ? "journal-body-paragraph--lead" : ""
          }`}
        >
          {trimmed}
        </p>
      );
    });
  };

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="journal-page" ref={mainRef}>
        <div className="editorial-container">
          <div className="editorial-grid">

            {/* ─── 1. TOP NAVIGATION ─── */}
            <div className="journal-top-nav reveal-up">
              <Link href="/journal" className="journal-back-link">
                <span className="journal-back-arrow" aria-hidden="true">←</span>
                <span>BACK TO JOURNAL</span>
              </Link>
              <span className="editorial-meta">ESSAYS &amp; FIELD OBSERVATIONS</span>
            </div>

            {/* ─── 2. ARTICLE HEADER ─── */}
            <header className="journal-page-header">
              <div className="journal-page-header__meta reveal-up">
                {entry.date && <span className="editorial-meta">{entry.date}</span>}
                {readingTime && <span className="editorial-meta">{readingTime}</span>}
                {trail && (
                  <span className="editorial-meta">
                    TRAIL — {trail.name.toUpperCase()}
                  </span>
                )}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="journal-page-header__tags">
                    {entry.tags.map((tag) => (
                      <span key={tag} className="editorial-meta journal-page-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <h1 className="journal-page-title editorial-title reveal-up">
                {entry.title}
              </h1>

              {entry.excerpt && (
                <p className="journal-page-excerpt editorial-body reveal-up">
                  {entry.excerpt}
                </p>
              )}

              <div className="journal-page-divider" />
            </header>

            {/* ─── 3. COVER PHOTOGRAPH ─── */}
            {coverPhoto && (
              <div className="journal-hero-container">
                <div
                  className="journal-hero-wrap reveal-clip"
                  data-orientation={coverPhoto.orientation || "landscape"}
                >
                  <Image
                    src={coverPhoto.src}
                    alt={coverPhoto.alt || entry.title}
                    fill
                    priority
                    sizes="100vw"
                    className="journal-hero-image"
                  />
                </div>
                {coverPhoto.shortCaption && (
                  <p className="journal-hero-caption editorial-meta reveal-up">
                    {coverPhoto.shortCaption}
                  </p>
                )}
              </div>
            )}

            {/* ─── 4. ARTICLE BODY ─── */}
            {entry.body && (
              <section className="journal-article-section journal-article-body">
                <div className="journal-reading-column">
                  {renderBodyContent(entry.body)}
                </div>
              </section>
            )}

            {/* ─── 5. RELATED PHOTOGRAPHS ─── */}
            {relatedPhotos.length > 0 && (
              <section className="journal-article-section journal-related-photos-section">
                <div className="journal-section-header">
                  <span className="editorial-meta">PHOTOGRAPHS FROM THIS ESSAY</span>
                  <div className="journal-section-divider" />
                </div>

                <div className="journal-related-photos-grid">
                  {relatedPhotos.map((photo, i) => (
                    <figure key={photo.id} className="journal-related-photo-card">
                      <div
                        className="journal-related-photo-wrap reveal-clip"
                        data-orientation={photo.orientation || "landscape"}
                      >
                        <Image
                          src={photo.src}
                          alt={photo.alt || photo.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="journal-related-photo-image"
                        />
                      </div>
                      <figcaption className="journal-related-photo-caption">
                        <span className="editorial-meta">
                          {(i + 1).toString().padStart(2, "0")} — {photo.title}
                        </span>
                        {photo.shortCaption && (
                          <p className="editorial-meta photo-caption-text">
                            {photo.shortCaption}
                          </p>
                        )}
                        {photo.photographerNote && (
                          <p className="editorial-body photo-note-text">
                            &ldquo;{photo.photographerNote}&rdquo;
                          </p>
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* ─── 6. RELATED TRAIL ─── */}
            {trail && (
              <section className="journal-article-section journal-related-trail-section">
                <div className="journal-section-header">
                  <span className="editorial-meta">EXPEDITION ARCHIVE</span>
                  <div className="journal-section-divider" />
                </div>

                <Link href={`/trails/${trail.slug}`} className="journal-related-trail-card">
                  <div className="journal-related-trail-info">
                    <span className="editorial-meta">JOURNEY CONNECTED TO THIS WRITING</span>
                    <h3 className="journal-related-trail-title editorial-headline">
                      {trail.name}
                    </h3>
                    {trail.location && (
                      <p className="editorial-meta">
                        {trail.location}{trail.country ? `, ${trail.country}` : ""}
                      </p>
                    )}
                    {trail.shortDescription && (
                      <p className="editorial-body journal-related-trail-desc">
                        {trail.shortDescription}
                      </p>
                    )}
                  </div>
                  <span className="journal-related-trail-cta">
                    <span>EXPLORE TRAIL</span>
                    <span className="journal-action-arrow" aria-hidden="true">→</span>
                  </span>
                </Link>
              </section>
            )}

            {/* ─── 7. MORE FROM JOURNAL ─── */}
            {moreEntries.length > 0 && (
              <section className="journal-article-section journal-more-section">
                <div className="journal-section-header">
                  <span className="editorial-meta">FURTHER READING</span>
                  <div className="journal-section-divider" />
                </div>

                <div className="journal-more-grid">
                  {moreEntries.map((moreEntry) => (
                    <Link
                      href={`/journal/${moreEntry.slug}`}
                      key={moreEntry.id}
                      className="journal-more-card"
                    >
                      <div className="journal-more-card__meta">
                        {moreEntry.date && (
                          <span className="editorial-meta">{moreEntry.date}</span>
                        )}
                        {moreEntry.body && (
                          <span className="editorial-meta">
                            {calculateReadingTime(moreEntry.body)}
                          </span>
                        )}
                      </div>
                      <h4 className="journal-more-card__title">
                        {moreEntry.title}
                      </h4>
                      {moreEntry.excerpt && (
                        <p className="journal-more-card__excerpt editorial-body">
                          {moreEntry.excerpt}
                        </p>
                      )}
                      <span className="journal-more-card__link">
                        <span>READ DISPATCH</span>
                        <span className="journal-action-arrow" aria-hidden="true">→</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* ─── 8. CLOSING ─── */}
            <footer className="journal-page-footer">
              <div className="journal-page-divider" />
              <div className="journal-footer-nav">
                <Link href="/journal" className="journal-footer-back">
                  <span className="journal-back-arrow" aria-hidden="true">←</span>
                  <span>BACK TO JOURNAL</span>
                </Link>
              </div>
            </footer>

          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
