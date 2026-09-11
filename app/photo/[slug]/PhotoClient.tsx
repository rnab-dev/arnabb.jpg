"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo, Trail, Project } from "../../../types";
import RouteTheme from "../../../components/theme/RouteTheme";
import Footer from "../../../components/navigation/Footer";
import "./photo-page.css";

interface Props {
  photo: Photo;
  adjacent: { previous: Photo | null; next: Photo | null };
  related: Photo[];
  project: Project | null;
  trail: Trail | null;
}

export default function PhotoClient({ photo, adjacent, related, project, trail }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Stagger reveal text elements
      gsap.fromTo(".reveal-up", 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.1 }
      );

      gsap.utils.toArray(".reveal-up-scroll").forEach((elem: any) => {
        gsap.fromTo(elem,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.2, ease: "power3.out",
            scrollTrigger: {
              trigger: elem,
              start: "top 90%",
              toggleActions: "play none none none"
            }
          }
        );
      });

      // Clip Reveal for the main image
      const mainImageWrap = document.querySelector(".photo-main-image-wrap");
      const mainImage = document.querySelector(".photo-main-image");
      
      if (mainImageWrap) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: mainImageWrap,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        });

        tl.fromTo(mainImageWrap, 
          { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.5, ease: "power3.inOut" }
        );
        
        if (mainImage) {
          tl.fromTo(mainImage,
            { scale: 1.03 },
            { scale: 1, duration: 1.5, ease: "power3.inOut" },
            "<"
          );
        }
      }

      // Clip Reveal for related images
      const images = document.querySelectorAll(".reveal-clip");
      images.forEach((imgWrap) => {
        const img = imgWrap.querySelector("img");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: imgWrap,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        });

        tl.fromTo(imgWrap, 
          { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.4, ease: "power3.inOut" }
        );
        
        if (img) {
          tl.fromTo(img,
            { scale: 1.05 },
            { scale: 1, duration: 1.4, ease: "power3.inOut" },
            "<"
          );
        }
      });
      
      // Horizontal Rules
      gsap.utils.toArray(".photo-rule").forEach((rule: any) => {
        gsap.fromTo(rule,
          { scaleX: 0, transformOrigin: "left center" },
          { 
            scaleX: 1, 
            duration: 1.5, 
            ease: "power3.inOut",
            scrollTrigger: {
              trigger: rule,
              start: "top 90%"
            }
          }
        );
      });

    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, [photo]);

  const paddedOrder = String(photo.sortOrder).padStart(2, "0");

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="photo-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <header className="photo-header">
            <div className="editorial-meta reveal-up">PHOTOGRAPH / {paddedOrder}</div>
            <h1 className="editorial-title reveal-up" style={{ fontSize: "clamp(48px, 6vw, 80px)", marginTop: "var(--space-4)" }}>
              {photo.title}
            </h1>
            <div className="photo-header-meta reveal-up">
              {photo.location && <span className="editorial-meta">{photo.location}</span>}
              {photo.location && photo.year && <span className="editorial-meta sep">·</span>}
              {photo.year && <span className="editorial-meta">{photo.year}</span>}
            </div>
          </header>

          <div className="photo-main-image-wrap" data-orientation={photo.orientation}>
            <Image 
              src={photo.src} 
              alt={photo.alt}
              fill
              priority
              sizes="100vw"
              className="photo-main-image"
            />
          </div>

          <section className="photo-info-spread">
            <div className="photo-info-left reveal-up-scroll">
              <span className="editorial-meta">TITLE</span>
              <h2 className="editorial-headline" style={{ fontSize: "clamp(24px, 3vw, 40px)", marginTop: "var(--space-2)" }}>
                {photo.title}
              </h2>
              {photo.category && photo.category.length > 0 && (
                <div style={{ marginTop: "var(--space-8)" }}>
                  <span className="editorial-meta">CATEGORY</span>
                  <div className="photo-info-tags">
                    {photo.category.map(cat => (
                      <span key={cat} className="editorial-meta">{cat}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="photo-info-right reveal-up-scroll">
              <span className="editorial-meta">DESCRIPTION</span>
              {photo.description && (
                <p className="editorial-body" style={{ marginTop: "var(--space-2)" }}>
                  {photo.description}
                </p>
              )}

              {photo.photographerNote && (
                <div style={{ marginTop: "var(--space-8)" }}>
                  <span className="editorial-meta">PHOTOGRAPHER'S NOTE</span>
                  <p className="editorial-body" style={{ marginTop: "var(--space-2)" }}>
                    {photo.photographerNote}
                  </p>
                </div>
              )}

              <div className="photo-info-metadata-grid">
                {photo.year && (
                  <div>
                    <span className="editorial-meta">YEAR</span>
                    <p className="editorial-body">{photo.year}</p>
                  </div>
                )}
                {photo.location && (
                  <div>
                    <span className="editorial-meta">LOCATION</span>
                    <p className="editorial-body">{photo.location}</p>
                  </div>
                )}
                {photo.country && (
                  <div>
                    <span className="editorial-meta">COUNTRY</span>
                    <p className="editorial-body">{photo.country}</p>
                  </div>
                )}
              </div>

              {photo.tags && photo.tags.length > 0 && (
                <div style={{ marginTop: "var(--space-8)" }}>
                  <span className="editorial-meta">TAGS</span>
                  <div className="photo-info-tags" style={{ marginTop: "var(--space-2)" }}>
                    {photo.tags.map(tag => (
                      <span key={tag} className="editorial-meta">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Relationships */}
          {(project || trail) && (
            <section className="photo-relationships reveal-up-scroll">
              <hr className="photo-rule" />
              <div className="photo-relationships-grid">
                {project && (
                  <div className="photo-relationship-item">
                    <span className="editorial-meta">PROJECT</span>
                    <Link href={`/work/${project.slug}`} className="photo-relationship-link">
                      PART OF {project.title.toUpperCase()} →
                    </Link>
                  </div>
                )}
                {trail && (
                  <div className="photo-relationship-item">
                    <span className="editorial-meta">TRAIL</span>
                    <Link href={`/trails/${trail.slug}`} className="photo-relationship-link">
                      FROM {trail.name.toUpperCase()} →
                    </Link>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Navigation */}
          <nav className="photo-nav-bottom reveal-up-scroll">
            <hr className="photo-rule" />
            
            <div className="photo-nav-links">
              {adjacent.previous ? (
                <Link href={`/photo/${adjacent.previous.slug}`} className="photo-nav-link photo-nav-prev">
                  <span className="editorial-meta">← PREVIOUS</span>
                  <h3 className="editorial-headline">{adjacent.previous.title}</h3>
                </Link>
              ) : <div />}
              
              <Link href="/archive" className="photo-nav-back editorial-meta">
                BACK TO ARCHIVE
              </Link>
              
              {adjacent.next ? (
                <Link href={`/photo/${adjacent.next.slug}`} className="photo-nav-link photo-nav-next">
                  <span className="editorial-meta">NEXT →</span>
                  <h3 className="editorial-headline">{adjacent.next.title}</h3>
                </Link>
              ) : <div />}
            </div>
          </nav>

          {/* Related Photos */}
          {related.length > 0 && (
            <section className="photo-related">
              <hr className="photo-rule" style={{ marginBottom: "var(--space-12)" }} />
              <h2 className="editorial-meta reveal-up-scroll" style={{ marginBottom: "var(--space-8)" }}>MORE PHOTOGRAPHS</h2>
              <div className="photo-related-grid">
                {related.map(rel => (
                  <Link href={`/photo/${rel.slug}`} key={rel.id} className="related-photo-item reveal-clip" data-orientation={rel.orientation}>
                    <Image 
                      src={rel.src} 
                      alt={rel.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="related-photo-image"
                    />
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
