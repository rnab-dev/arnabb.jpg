"use client";
import { useRef } from "react";
import Image from "next/image";
import "./archive-intro.css";

export default function ArchiveIntro() {
  const mainRef = useRef<HTMLElement>(null);


  return (
    <section id="archive-introduction" className="archive-intro" ref={mainRef}>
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
