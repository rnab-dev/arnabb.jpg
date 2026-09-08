"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import Footer from "../../components/navigation/Footer";
import "./archive.css";

// Reusing actual images
const ARCHIVE_IMAGES = [
  {
    id: "img1",
    src: "/images/portfolio/IMG_2227.jpg",
    alt: "Untitled — India, 2026",
    categories: ["ALL", "PLACES", "STREET"],
  },
  {
    id: "img2",
    src: "/images/portfolio/IMG_2441.jpg",
    alt: "Passage — India, 2026",
    categories: ["ALL", "DETAILS", "PLACES"],
  },
  {
    id: "img3",
    src: "/images/portfolio/IMG_3355.jpg",
    alt: "Threshold — India, 2024",
    categories: ["ALL", "DETAILS"],
  },
  {
    id: "img4",
    src: "/images/portfolio/IMG_2740.JPG",
    alt: "Expanse — India, 2025",
    categories: ["ALL", "NATURE", "PLACES"],
  },
  {
    id: "img5",
    src: "/images/portfolio/IMG_3361.jpg",
    alt: "Still — India, 2024",
    categories: ["ALL", "NATURE", "DETAILS"],
  }
];

const CATEGORIES = ["ALL", "PEOPLE", "PLACES", "DETAILS", "NATURE", "STREET"];

export default function ArchivePage() {
  const mainRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [displayedImages, setDisplayedImages] = useState(ARCHIVE_IMAGES);

  // Initial Theme Setup
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Ivory Theme
    const bgColor = "#F1EFE8";
    const textColor = "#111111";
    
    document.body.style.backgroundColor = bgColor;
    document.body.style.setProperty("--nav-color", textColor);
    document.documentElement.style.backgroundColor = bgColor;

    const ctx = gsap.context(() => {
      gsap.fromTo(".reveal-up", 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out", delay: 0.1 }
      );
      
      gsap.fromTo(".archive-item",
        { opacity: 0, clipPath: "inset(10% 0% 10% 0%)" },
        { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, stagger: 0.15, ease: "power3.out", delay: 0.3 }
      );
    }, mainRef);

    return () => {
      ctx.revert();
      document.body.style.backgroundColor = "";
      document.documentElement.style.backgroundColor = "";
    };
  }, []);

  // Filter Handler
  const handleFilter = (category: string) => {
    if (category === activeCategory) return;
    
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveCategory(category);
      setDisplayedImages(ARCHIVE_IMAGES.filter(img => img.categories.includes(category)));
      return;
    }

    // Fade out grid -> update state -> fade in
    gsap.to(gridRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: "power2.inOut",
      onComplete: () => {
        setActiveCategory(category);
        setDisplayedImages(ARCHIVE_IMAGES.filter(img => img.categories.includes(category)));
        
        // Reset clip-path on new items and fade back in
        gsap.fromTo(gridRef.current, 
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.1 }
        );
        
        gsap.fromTo(".archive-item",
          { clipPath: "inset(5% 0% 5% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.out" }
        );
      }
    });
  };

  return (
    <main className="archive-page" ref={mainRef}>
      <div className="editorial-container">
        
        <header className="archive-header">
          <h1 className="archive-title reveal-up">ARCHIVE</h1>
          
          <div className="archive-filters reveal-up">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat}
                className={`archive-filter-btn ${activeCategory === cat ? "is-active" : ""}`}
                onClick={() => handleFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        <div className="archive-grid" ref={gridRef}>
          {displayedImages.map((img) => (
            <div className="archive-item" key={img.id}>
              <div className="archive-image-wrap">
                <Image 
                  src={img.src} 
                  alt={img.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="archive-image"
                />
              </div>
            </div>
          ))}
          {displayedImages.length === 0 && (
            <div style={{ gridColumn: "1 / span 12", textAlign: "center", padding: "10vh 0", opacity: 0.5, fontFamily: "var(--font-mono)" }}>
              NO PHOTOGRAPHS IN THIS CATEGORY YET.
            </div>
          )}
        </div>

      </div>
      <Footer />
    </main>
  );
}
