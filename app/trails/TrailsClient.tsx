"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Trail, Photo } from "../../types";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./trails-index.css";

interface TrailWithCover {
  trail: Trail;
  coverPhoto: Photo | null;
  photoCount: number;
}

interface Props {
  trailsData: TrailWithCover[];
}

export default function TrailsClient({ trailsData }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text (safely guarded against empty node lists)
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

      // Scroll reveal for sequence items when trails exist
      if (trailsData.length > 0) {
        gsap.utils.toArray<HTMLElement>(".trail-sequence-item").forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: item,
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
      }
    }, mainRef);

    return () => ctx.revert();
  }, [trailsData]);

  const featured = trailsData.length > 0 ? trailsData[0] : null;
  const sequence = trailsData.length > 1 ? trailsData.slice(1) : [];

  return (
    <>
      <RouteTheme theme="paper" />
      <main className="trails-index" ref={mainRef}>
        <div className="editorial-container">
          <div className="editorial-grid">
            
            {/* ─── MASTHEAD ─── */}
            <header className="trails-header">
              <div className="trails-header-meta reveal-up">
                <span className="editorial-meta">ARCHIVE / EXPEDITIONS &amp; PLACES</span>
                <span className="editorial-meta">TRAILS OF LIGHT</span>
              </div>
              <h1 className="editorial-title reveal-up">TRAILS</h1>
              <p className="trails-subtitle editorial-body reveal-up">
                A curated photographic archive of journeys, landscapes, and field observations documenting the atmosphere and spirit of places.
              </p>
              <div className="trails-header-divider" />
            </header>

            {/* ─── CONTENT OR DIGNIFIED EMPTY STATE ─── */}
            {trailsData.length === 0 ? (
              <div className="trails-empty-state reveal-up">
                <div className="trails-empty-badge">
                  <span className="editorial-meta">CURATION IN PROGRESS</span>
                </div>
                <h2 className="editorial-headline trails-empty-headline">
                  The trail archive is currently being assembled.
                </h2>
                <p className="editorial-body trails-empty-description">
                  Photographic records, route diaries, and visual sequences from recent journeys are undergoing curation for this publication. In the interim, explore the curated portfolios or browse the complete photography archive.
                </p>
                <div className="trails-empty-actions">
                  <Link href="/work" className="trails-action-link">
                    <span>EXPLORE SELECTED WORKS</span>
                    <span className="trails-action-arrow" aria-hidden="true">→</span>
                  </Link>
                  <Link href="/archive" className="trails-action-link trails-action-link--secondary">
                    <span>BROWSE PHOTO ARCHIVE</span>
                    <span className="trails-action-arrow" aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="trails-content-wrapper">
                {/* ─── FEATURED JOURNEY ─── */}
                {featured && (
                  <section className="trail-featured-section">
                    <Link
                      href={`/trails/${featured.trail.slug}`}
                      className="trail-featured-card"
                    >
                      <div
                        className="trail-featured__image-wrap reveal-clip"
                        data-orientation={featured.coverPhoto?.orientation || "landscape"}
                      >
                        {featured.coverPhoto ? (
                          <Image
                            src={featured.coverPhoto.src}
                            alt={featured.coverPhoto.alt || featured.trail.name}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 60vw"
                            className="trail-featured__image"
                          />
                        ) : (
                          <div className="trail-image-fallback" />
                        )}
                      </div>

                      <div className="trail-featured__content reveal-up">
                        <div className="trail-featured__meta">
                          <span className="editorial-meta">FEATURED EXPEDITION / 01</span>
                          {featured.photoCount > 0 && (
                            <span className="editorial-meta">
                              {featured.photoCount} PHOTOGRAPH{featured.photoCount > 1 ? "S" : ""}
                            </span>
                          )}
                        </div>

                        <h2 className="trail-featured__title editorial-headline">
                          {featured.trail.name}
                        </h2>

                        <div className="trail-featured__location-row">
                          {featured.trail.location && (
                            <span className="editorial-meta">
                              {featured.trail.location}
                              {featured.trail.country ? `, ${featured.trail.country}` : ""}
                            </span>
                          )}
                          {featured.trail.date && (
                            <span className="editorial-meta">{featured.trail.date}</span>
                          )}
                          {featured.trail.days && (
                            <span className="editorial-meta">{featured.trail.days} DAYS</span>
                          )}
                        </div>

                        {featured.trail.shortDescription && (
                          <p className="trail-featured__description editorial-body">
                            {featured.trail.shortDescription}
                          </p>
                        )}

                        <span className="trail-featured__link-label">
                          <span>EXPLORE TRAIL</span>
                          <span className="trail-action-arrow" aria-hidden="true">→</span>
                        </span>
                      </div>
                    </Link>
                  </section>
                )}

                {/* ─── CURATED SEQUENCE (REMAINING TRAILS) ─── */}
                {sequence.length > 0 && (
                  <section className="trail-sequence-section">
                    <div className="trail-sequence-header reveal-up">
                      <span className="editorial-meta">FURTHER EXPEDITIONS</span>
                      <div className="trail-sequence-divider" />
                    </div>

                    <div className="trail-sequence-list">
                      {sequence.map(({ trail, coverPhoto, photoCount }, idx) => {
                        const sequenceIndex = (idx + 2).toString().padStart(2, "0");
                        // Alternating editorial rhythms
                        const rhythmClass = idx % 2 === 0
                          ? "trail-seq--image-left"
                          : "trail-seq--image-right";

                        return (
                          <Link
                            href={`/trails/${trail.slug}`}
                            key={trail.id}
                            className={`trail-sequence-item ${rhythmClass}`}
                          >
                            <div className="trail-seq__meta">
                              <span className="editorial-meta">TRAIL {sequenceIndex}</span>
                              {trail.date && <span className="editorial-meta">{trail.date}</span>}
                              {trail.location && (
                                <span className="editorial-meta">
                                  {trail.location}{trail.country ? `, ${trail.country}` : ""}
                                </span>
                              )}
                              {photoCount > 0 && (
                                <span className="editorial-meta">
                                  {photoCount} PHOTO{photoCount > 1 ? "S" : ""}
                                </span>
                              )}
                            </div>

                            <div className="trail-seq__body">
                              <div
                                className="trail-seq__image-wrap reveal-clip"
                                data-orientation={coverPhoto?.orientation || "landscape"}
                              >
                                {coverPhoto ? (
                                  <Image
                                    src={coverPhoto.src}
                                    alt={coverPhoto.alt || trail.name}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
                                    className="trail-seq__image"
                                  />
                                ) : (
                                  <div className="trail-image-fallback" />
                                )}
                              </div>

                              <div className="trail-seq__info">
                                <h3 className="trail-seq__title">{trail.name}</h3>
                                {trail.shortDescription && (
                                  <p className="trail-seq__description editorial-body">
                                    {trail.shortDescription}
                                  </p>
                                )}
                                <span className="trail-seq__cta">
                                  <span>VIEW JOURNEY</span>
                                  <span className="trail-action-arrow" aria-hidden="true">→</span>
                                </span>
                              </div>
                            </div>
                          </Link>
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
