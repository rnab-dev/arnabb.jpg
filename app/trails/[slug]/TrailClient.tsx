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
}

export default function TrailClient({ trail, photos, coverPhoto }: Props) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text Staggers
      gsap.fromTo(".reveal-up", {
        opacity: 0,
        y: 30
      }, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.1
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
      
      // Horizontal Rules Reveal
      gsap.utils.toArray(".trail-rule").forEach((rule: any) => {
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
  }, [trail, photos]);

  // Look for any photos that have a photographerNote for the Personal Observations section
  const photosWithNotes = photos.filter(p => p.photographerNote);

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="trail-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          {/* --- 1. OPENING --- */}
          <header className="trail-page-header">
            <div className="editorial-meta reveal-up">TRAIL — {(trail.id.split('-')[1] || '').toUpperCase()}</div>
            <h1 className="editorial-title reveal-up">{trail.name}</h1>
            <div className="trail-meta-row reveal-up">
              {trail.location && <span className="editorial-meta">{trail.location}</span>}
              {trail.country && <span className="editorial-meta">{trail.country}</span>}
              {trail.date && <span className="editorial-meta">{trail.date}</span>}
            </div>
          </header>

          {coverPhoto && (
            <div className="trail-hero-wrap reveal-clip" data-orientation={coverPhoto.orientation}>
              <Image 
                src={coverPhoto.src} 
                alt={coverPhoto.alt}
                fill
                priority
                sizes="100vw"
                className="trail-hero-image"
              />
            </div>
          )}

          {trail.shortDescription && (
            <div className="trail-intro reveal-up">
              <p className="editorial-body">{trail.shortDescription}</p>
            </div>
          )}

          {/* --- 2. THE JOURNEY --- */}
          {trail.diary && (
            <section className="trail-section trail-journey">
              <hr className="trail-rule" />
              <h2 className="editorial-headline reveal-up">The Journey</h2>
              <div className="trail-journey-content reveal-up">
                <p className="editorial-body">{trail.diary}</p>
              </div>
            </section>
          )}

          {/* --- 3. PHOTOGRAPHIC SEQUENCE --- */}
          {photos.length > 0 && (
            <section className="trail-section trail-photographs">
              <div className="photo-sequence">
                {photos.map((photo, index) => {
                  // Create an asymmetric rhythm
                  const isLarge = index % 4 === 0 || index % 4 === 3;
                  const alignClass = isLarge ? "photo-block--large" : (index % 2 === 0 ? "photo-block--left" : "photo-block--right");
                  
                  return (
                    <div className={`photo-block ${alignClass}`} key={photo.id}>
                      <div className="photo-block-meta reveal-up">
                        <span className="editorial-meta">{(index + 1).toString().padStart(2, "0")} / {photo.category[0] || 'OBSERVATION'}</span>
                        <span className="editorial-meta">{photo.title}</span>
                      </div>
                      
                      <div className="photo-block-image-wrap reveal-clip" data-orientation={photo.orientation}>
                        <Image 
                          src={photo.src} 
                          alt={photo.alt}
                          fill
                          sizes={isLarge ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
                          className="photo-block-image"
                        />
                      </div>
                      
                      {photo.shortCaption && (
                        <p className="photo-block-caption editorial-meta reveal-up">
                          {photo.shortCaption}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* --- 4. FIELD NOTES --- */}
          {(trail.howToGetThere || trail.gettingAround || trail.days || trail.photographyNotes || (trail.favouriteSpots && trail.favouriteSpots.length > 0)) && (
            <section className="trail-section trail-field-notes">
              <hr className="trail-rule" />
              <h2 className="editorial-headline reveal-up">Field Notes</h2>
              <div className="field-notes-grid">
                
                {trail.days && (
                  <div className="field-note reveal-up">
                    <span className="editorial-meta">TIME NEEDED</span>
                    <p className="editorial-body">{trail.days} DAYS</p>
                  </div>
                )}
                
                {trail.howToGetThere && (
                  <div className="field-note reveal-up">
                    <span className="editorial-meta">HOW I GOT THERE</span>
                    <p className="editorial-body">{trail.howToGetThere}</p>
                  </div>
                )}

                {trail.gettingAround && (
                  <div className="field-note reveal-up">
                    <span className="editorial-meta">GETTING AROUND</span>
                    <p className="editorial-body">{trail.gettingAround}</p>
                  </div>
                )}

                {trail.photographyNotes && (
                  <div className="field-note reveal-up">
                    <span className="editorial-meta">PHOTOGRAPHY NOTES</span>
                    <p className="editorial-body">{trail.photographyNotes}</p>
                  </div>
                )}

                {trail.favouriteSpots && trail.favouriteSpots.length > 0 && (
                  <div className="field-note reveal-up">
                    <span className="editorial-meta">FAVOURITE SPOTS</span>
                    <ul className="editorial-body field-note-list">
                      {trail.favouriteSpots.map((spot, i) => (
                        <li key={i}>{(i+1).toString().padStart(2, "0")} — {spot}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* --- 5. PERSONAL OBSERVATIONS --- */}
          {photosWithNotes.length > 0 && (
            <section className="trail-section trail-observations">
              <hr className="trail-rule" />
              <h2 className="editorial-headline reveal-up">What I Noticed</h2>
              <div className="observations-list">
                {photosWithNotes.map((photo, index) => (
                  <div className="observation-item reveal-up" key={`obs-${photo.id}`}>
                    <span className="editorial-meta">0{index + 1} — {photo.title}</span>
                    <p className="editorial-body">{photo.photographerNote}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* --- 6. ENDING --- */}
          <footer className="trail-page-footer reveal-up">
            <hr className="trail-rule" style={{ marginBottom: "var(--space-12)" }} />
            <Link href="/trails" className="trail-page-back">
              ← MORE TRAILS
            </Link>
          </footer>

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
