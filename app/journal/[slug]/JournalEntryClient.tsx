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

export default function JournalEntryClient({ entry, coverPhoto, trail, relatedPhotos, moreEntries }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text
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

      // Clip Reveal Images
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
      gsap.utils.toArray(".journal-rule").forEach((rule: any) => {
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
  }, [entry]);

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="journal-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <header className="journal-page-header">
            <div className="editorial-meta reveal-up">JOURNAL</div>
            <div className="journal-page-meta-row reveal-up">
              {entry.date && <span className="editorial-meta">{entry.date}</span>}
              {entry.tags.map(tag => (
                <span key={tag} className="editorial-meta">{tag}</span>
              ))}
            </div>
            <h1 className="editorial-title reveal-up">{entry.title}</h1>
            
            {entry.excerpt && (
              <p className="journal-page-excerpt editorial-body reveal-up">
                {entry.excerpt}
              </p>
            )}
          </header>

          {coverPhoto && (
            <div className="journal-hero-wrap reveal-clip" data-orientation={coverPhoto.orientation}>
              <Image 
                src={coverPhoto.src} 
                alt={coverPhoto.alt}
                fill
                priority
                sizes="100vw"
                className="journal-hero-image"
              />
            </div>
          )}

          {entry.body && (
            <section className="journal-article-body">
              <div className="journal-article-content reveal-up-scroll">
                <p className="editorial-body">{entry.body}</p>
              </div>
            </section>
          )}

          {/* Related Photographs */}
          {relatedPhotos.length > 0 && (
            <section className="journal-related-photos">
              <h2 className="editorial-meta reveal-up-scroll" style={{ marginBottom: "var(--space-8)" }}>RELATED PHOTOGRAPHS</h2>
              <div className="journal-related-photos-grid">
                {relatedPhotos.map(photo => (
                  <div key={photo.id} className="related-photo-item reveal-clip" data-orientation={photo.orientation}>
                    <Image 
                      src={photo.src} 
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="related-photo-image"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Trail */}
          {trail && (
            <section className="journal-related-trail reveal-up-scroll">
              <hr className="journal-rule" />
              <div className="related-trail-content">
                <span className="editorial-meta">RELATED TRAIL</span>
                <Link href={`/trails/${trail.slug}`} className="related-trail-link">
                  <h3 className="editorial-headline" style={{ fontSize: "clamp(24px, 3vw, 40px)", marginTop: "var(--space-2)" }}>
                    {trail.name}
                  </h3>
                </Link>
                {trail.location && <p className="editorial-body" style={{ marginTop: "var(--space-4)" }}>{trail.location}</p>}
              </div>
            </section>
          )}

          {/* More from Journal */}
          {moreEntries.length > 0 && (
            <section className="journal-more-entries">
              <hr className="journal-rule" />
              <h2 className="editorial-meta reveal-up-scroll" style={{ marginBottom: "var(--space-8)" }}>MORE FROM THE JOURNAL</h2>
              <div className="more-entries-list">
                {moreEntries.map(moreEntry => (
                  <Link href={`/journal/${moreEntry.slug}`} key={moreEntry.id} className="more-entry-link reveal-up-scroll">
                    <span className="editorial-meta">{moreEntry.date || "JOURNAL"}</span>
                    <h3 className="editorial-headline" style={{ fontSize: "clamp(20px, 2.5vw, 32px)", marginTop: "var(--space-2)" }}>
                      {moreEntry.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <footer className="journal-page-footer reveal-up-scroll">
            <hr className="journal-rule" style={{ marginBottom: "var(--space-12)" }} />
            <Link href="/journal" className="journal-page-back">
              ← BACK TO JOURNAL
            </Link>
          </footer>

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
