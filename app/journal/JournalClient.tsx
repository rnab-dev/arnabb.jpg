"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JournalEntry, Photo, Trail } from "../../types";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./journal-index.css";

interface EnrichedJournalEntry {
  entry: JournalEntry;
  coverPhoto: Photo | null;
  trail: Trail | null;
}

interface Props {
  entriesData: EnrichedJournalEntry[];
}

function calculateReadingTime(bodyText: string): string {
  if (!bodyText) return "";
  const words = bodyText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} MIN READ`;
}

export default function JournalClient({ entriesData }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text on initial render (safely guarded against empty node lists)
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

      // Scroll-triggered reveals for article blocks
      if (entriesData.length > 0) {
        gsap.utils.toArray<HTMLElement>(".journal-article-item").forEach((elem) => {
          gsap.fromTo(
            elem,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: elem,
                start: "top 85%",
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
              clipPath: "inset(0% 0% 0% 0)",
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
      }
    }, mainRef);

    return () => ctx.revert();
  }, [entriesData]);

  const featured = entriesData.length > 0 ? entriesData[0] : null;
  const subsequentEntries = entriesData.length > 1 ? entriesData.slice(1) : [];

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="journal-index" ref={mainRef}>
        <div className="editorial-container">
          <div className="editorial-grid">

            {/* ─── MASTHEAD ─── */}
            <header className="journal-header">
              <div className="journal-header-meta reveal-up">
                <span className="editorial-meta">ESSAYS &amp; DISPATCHES / VOL. I</span>
                <span className="editorial-meta">TRAILS OF LIGHT</span>
              </div>
              <h1 className="editorial-title reveal-up">JOURNAL</h1>
              <p className="journal-subtitle editorial-body reveal-up">
                Notes from the field, technical observations, photographic reflections, and stories behind the images.
              </p>
              <div className="journal-header-divider" />
            </header>

            {/* ─── EMPTY STATE (CURATION IN PROGRESS) ─── */}
            {entriesData.length === 0 ? (
              <div className="journal-empty-state reveal-up">
                <div className="journal-empty-badge">
                  <span className="editorial-meta">EDITORIAL IN PREPARATION</span>
                </div>
                <h2 className="editorial-headline journal-empty-headline">
                  The journal is currently being assembled.
                </h2>
                <p className="editorial-body journal-empty-description">
                  Essays, technical field observations, and stories from recent photographic journeys are being curated for publication. In the interim, explore our photographic trails or browse the curated print portfolios.
                </p>
                <div className="journal-empty-actions">
                  <Link href="/trails" className="journal-action-link">
                    <span>EXPLORE TRAILS</span>
                    <span className="journal-action-arrow" aria-hidden="true">→</span>
                  </Link>
                  <Link href="/work" className="journal-action-link journal-action-link--secondary">
                    <span>VIEW SELECTED WORKS</span>
                    <span className="journal-action-arrow" aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="journal-content-wrapper">

                {/* ─── FEATURED ENTRY (COVER STORY) ─── */}
                {featured && (
                  <section className="journal-featured-section">
                    <Link
                      href={`/journal/${featured.entry.slug}`}
                      className="journal-featured-card"
                    >
                      <div className="journal-featured__header">
                        <div className="journal-featured__meta">
                          <span className="editorial-meta">COVER ESSAY / 01</span>
                          {featured.entry.date && (
                            <span className="editorial-meta">{featured.entry.date}</span>
                          )}
                          {featured.entry.body && (
                            <span className="editorial-meta">
                              {calculateReadingTime(featured.entry.body)}
                            </span>
                          )}
                          {featured.trail && (
                            <span className="editorial-meta">
                              TRAIL — {featured.trail.name.toUpperCase()}
                            </span>
                          )}
                        </div>

                        <h2 className="journal-featured__title editorial-headline">
                          {featured.entry.title}
                        </h2>

                        {featured.entry.excerpt && (
                          <p className="journal-featured__excerpt editorial-body">
                            {featured.entry.excerpt}
                          </p>
                        )}
                      </div>

                      {featured.coverPhoto && (
                        <div
                          className="journal-featured__image-wrap reveal-clip"
                          data-orientation={featured.coverPhoto.orientation || "landscape"}
                        >
                          <Image
                            src={featured.coverPhoto.src}
                            alt={featured.coverPhoto.alt || featured.entry.title}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 85vw"
                            className="journal-featured__image"
                          />
                        </div>
                      )}

                      <div className="journal-featured__footer">
                        {featured.entry.tags && featured.entry.tags.length > 0 && (
                          <div className="journal-featured__tags">
                            {featured.entry.tags.map((tag) => (
                              <span key={tag} className="editorial-meta journal-tag">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <span className="journal-featured__read-cta">
                          <span>READ ESSAY</span>
                          <span className="journal-action-arrow" aria-hidden="true">→</span>
                        </span>
                      </div>
                    </Link>
                  </section>
                )}

                {/* ─── CURATED ARTICLE LISTING (SUBSEQUENT ENTRIES) ─── */}
                {subsequentEntries.length > 0 && (
                  <section className="journal-articles-section">
                    <div className="journal-articles-header reveal-up">
                      <span className="editorial-meta">FURTHER ESSAYS &amp; DISPATCHES</span>
                      <div className="journal-articles-divider" />
                    </div>

                    <div className="journal-articles-list">
                      {subsequentEntries.map(({ entry, coverPhoto, trail }, idx) => {
                        const entryIndex = (idx + 2).toString().padStart(2, "0");
                        const readingTime = calculateReadingTime(entry.body);
                        const isVisualLed = idx % 2 === 0;

                        return (
                          <article
                            key={entry.id}
                            className="journal-article-item"
                          >
                            <Link
                              href={`/journal/${entry.slug}`}
                              className={`journal-article-card ${
                                isVisualLed ? "journal-card--visual" : "journal-card--literary"
                              }`}
                            >
                              <div className="journal-article__content">
                                <div className="journal-article__meta">
                                  <span className="editorial-meta">DISPATCH {entryIndex}</span>
                                  {entry.date && (
                                    <span className="editorial-meta">{entry.date}</span>
                                  )}
                                  {readingTime && (
                                    <span className="editorial-meta">{readingTime}</span>
                                  )}
                                  {trail && (
                                    <span className="editorial-meta">
                                      TRAIL — {trail.name.toUpperCase()}
                                    </span>
                                  )}
                                </div>

                                <h3 className="journal-article__title">
                                  {entry.title}
                                </h3>

                                {entry.excerpt && (
                                  <p className="journal-article__excerpt editorial-body">
                                    {entry.excerpt}
                                  </p>
                                )}

                                <div className="journal-article__bottom">
                                  {entry.tags && entry.tags.length > 0 && (
                                    <div className="journal-article__tags">
                                      {entry.tags.slice(0, 3).map((tag) => (
                                        <span key={tag} className="editorial-meta journal-tag">
                                          #{tag}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <span className="journal-article__cta">
                                    <span>READ ARTICLE</span>
                                    <span className="journal-action-arrow" aria-hidden="true">→</span>
                                  </span>
                                </div>
                              </div>

                              {coverPhoto && (
                                <div
                                  className="journal-article__image-wrap reveal-clip"
                                  data-orientation={coverPhoto.orientation || "landscape"}
                                >
                                  <Image
                                    src={coverPhoto.src}
                                    alt={coverPhoto.alt || entry.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 45vw, 35vw"
                                    className="journal-article__image"
                                  />
                                </div>
                              )}
                            </Link>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}

              </div>
            )}

          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
