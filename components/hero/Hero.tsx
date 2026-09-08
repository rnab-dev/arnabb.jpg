// components/hero/Hero.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { initHeroScroll } from "../../lib/animations/heroScroll";
import "./hero.css";

export default function Hero() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
    const cleanup = initHeroScroll();
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <section
      className={`hero${loaded ? " hero--loaded" : ""}`}
      aria-label="Introduction"
    >
      {/* ── Asymmetric Metadata Marginalia ── */}
      <div className="hero__meta hero__meta--left">
        <span>VISUAL ARCHIVE</span>
        <span>INDIA</span>
      </div>

      <div className="hero__meta hero__meta--right">
        <span>2026</span>
        <span>01 / 01</span>
      </div>

      {/* ── Top Typography: TRAILS ── */}
      {/* Positioned high, left-aligned, pushed partially behind the image */}
      <div className="hero__title hero__title--top">
        TRAILS
      </div>

      {/* ── The Photographic Object ── */}
      {/* Positioned center-right, narrow portrait, acting as the visual anchor */}
      <div className="hero__image-wrapper">
        <Image
          src="/images/portfolio/IMG_2227.jpg"
          alt="Featured photograph — Trails of Light"
          fill
          priority
          className="hero__image"
          style={{ objectFit: "cover", objectPosition: "center top" }}
          sizes="(max-width: 768px) 55vw, min(34vw, 480px)"
        />
      </div>

      {/* ── Middle Typography: OF ── */}
      {/* Acts as a much smaller connector */}
      <div className="hero__title hero__title--middle">
        OF
      </div>

      {/* ── Bottom Typography: LIGHT ── */}
      {/* Positioned lower, extending toward the right */}
      <div className="hero__title hero__title--bottom">
        LIGHT
      </div>

      {/* ── Scroll indicator ── */}
      <div className="hero__scroll">
        <span>SCROLL TO EXPLORE</span>
        <span className="hero__scroll-arrow">↓</span>
      </div>
    </section>
  );
}
