"use client";

import React, { useEffect } from "react";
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

export default function JournalClient({ entriesData }: Props) {
  useEffect(() => {
    if (entriesData.length === 0) return;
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

    });

    return () => ctx.revert();
  }, [entriesData]);

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="journal-index">
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <div className="journal-header">
            <div className="editorial-meta reveal-up">JOURNAL</div>
            <h1 className="editorial-title reveal-up" style={{ fontSize: "clamp(48px, 6vw, 96px)", marginTop: "var(--space-4)" }}>
              NOTES FROM THE TRAIL
            </h1>
            <div className="journal-intro reveal-up">
              <p className="editorial-body">
                A collection of field notes, observations, photographic thoughts, and stories connected to the journeys behind Trails of Light.
              </p>
            </div>
          </div>

          {entriesData.length === 0 ? (
            <div className="journal-empty-state reveal-up">
              <hr className="journal-rule" />
              <h2 className="editorial-headline" style={{ fontSize: "clamp(24px, 3vw, 40px)", color: "var(--color-muted)" }}>
                THE JOURNAL IS QUIET FOR NOW.
              </h2>
              <p className="editorial-body" style={{ marginTop: "var(--space-4)" }}>
                More notes, observations and stories will appear here soon.
              </p>
            </div>
          ) : (
            <div className="journal-list">
              {entriesData.map(({ entry, coverPhoto, trail }, index) => {
                // Curated deterministic rhythm
                const isVisualLed = index % 2 === 0;

                return (
                  <div key={entry.id} className="journal-entry-wrapper">
                    <hr className="journal-rule" />
                    
                    <Link href={`/journal/${entry.slug}`} className={`journal-entry ${isVisualLed ? "journal-entry--visual" : "journal-entry--text"}`}>
                      
                      <div className="journal-entry-content reveal-up-scroll">
                        <div className="journal-entry-meta">
                          {entry.date && <span className="editorial-meta">{entry.date}</span>}
                          {trail && <span className="editorial-meta">TRAIL — {trail.name.toUpperCase()}</span>}
                        </div>
                        
                        <h2 className="journal-entry-title">{entry.title}</h2>
                        
                        {entry.excerpt && (
                          <p className="journal-entry-excerpt editorial-body">
                            {entry.excerpt}
                          </p>
                        )}
                        
                        <div className="journal-entry-tags">
                          {entry.tags.map(tag => (
                            <span key={tag} className="editorial-meta">{tag}</span>
                          ))}
                        </div>
                      </div>

                      {coverPhoto && (
                        <div className="journal-entry-image-wrap reveal-clip" data-orientation={coverPhoto.orientation}>
                          <Image 
                            src={coverPhoto.src} 
                            alt={coverPhoto.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="journal-entry-image"
                          />
                        </div>
                      )}

                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
