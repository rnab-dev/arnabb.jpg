"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./archive-intro.css";

export default function ArchiveIntro() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!mainRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: mainRef.current,
          start: "top 75%",
          end: "bottom top",
          toggleActions: "play none none reverse",
        },
      });

    // 1. Reveal Label
    tl.to(".intro-reveal-label", {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
    }, 0);

    // 2. Reveal Main Statement
    tl.to(".intro-reveal-statement", {
      opacity: 1,
      y: 0,
      duration: 1.0,
      ease: "power3.out",
    }, 0.1);

    // 3. Reveal Description
    tl.to(".intro-reveal-desc", {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
    }, 0.2);

    // 4. Reveal Image Frame & Scale inner image down slightly
    tl.to(".intro-reveal-image-frame", {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power3.out",
    }, 0.15);
    
    tl.to(".intro-image", {
      scale: 1,
      duration: 1.8,
      ease: "power2.out",
    }, 0.15);

    // 5. Reveal Meta & Caption
    tl.to([".intro-reveal-meta", ".intro-reveal-caption"], {
      opacity: 0.5,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
    }, 0.4);
    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section className="archive-intro" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid intro-grid">
          
          {/* ─── LEFT: Typography ─── */}
          <div className="intro-content">
            <div className="editorial-meta intro-label intro-reveal-text intro-reveal-label">
              ABOUT / THE ARCHIVE
            </div>
            
            <h2 className="editorial-title intro-statement intro-reveal-text intro-reveal-statement">
              PHOTOGRAPHS OF<br />
              PLACES, PEOPLE,<br />
              LIGHT & ORDINARY<br />
              MOMENTS.
            </h2>
            
            <p className="editorial-body intro-description intro-reveal-text intro-reveal-desc">
              An ongoing visual record exploring everyday landscapes, 
              architecture, and transient details across India. The archive 
              is organized not by chronology, but by atmospheric relationship 
              and visual rhythm.
            </p>
            
            <div className="editorial-meta intro-meta intro-reveal-meta">
              <span>EST. 2026</span>
              <span>—</span>
              <span>INDEPENDENT PUBLICATION</span>
            </div>
          </div>

          {/* ─── RIGHT: Photography ─── */}
          <div className="intro-visual">
            <div className="intro-image-frame intro-reveal-image-frame">
              <Image
                src="/images/portfolio/IMG_2441.jpg"
                alt="Architectural details — Archive Introduction"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="intro-image"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="editorial-meta intro-caption intro-reveal-text intro-reveal-caption">
              ARCHIVE REFERENCE 001
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
