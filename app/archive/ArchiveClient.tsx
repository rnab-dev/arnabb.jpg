"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { Photo } from "../../types";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./archive.css";

// The categories used across allPhotos for filtering
const CATEGORIES = ["ALL", "PEOPLE", "PLACES", "DETAILS", "NATURE", "STREET", "ARCHITECTURE", "LIGHT"];

interface Props {
  initialPhotos: Photo[];
}

export default function ArchiveClient({ initialPhotos }: Props) {
  const mainRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [displayedImages, setDisplayedImages] = useState(initialPhotos);

  const filterTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const filterTokenRef = useRef(0);

  // Initial Theme Setup
  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;

    const ctx = gsap.context(() => {
      const revealUps = mainRef.current?.querySelectorAll(".reveal-up");
      if (revealUps && revealUps.length > 0) {
        gsap.fromTo(revealUps, 
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out", delay: 0.1 }
        );
      }
      
      const archiveItems = mainRef.current?.querySelectorAll(".archive-item");
      if (archiveItems && archiveItems.length > 0) {
        gsap.fromTo(archiveItems,
          { opacity: 0, clipPath: "inset(10% 0% 10% 0%)" },
          { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, stagger: 0.15, ease: "power3.out", delay: 0.3 }
        );
      }
    }, mainRef);

    return () => {
      ctx.revert();
      if (filterTimelineRef.current) {
        filterTimelineRef.current.kill();
        filterTimelineRef.current = null;
      }
    };
  }, []);

  // Filter Handler
  const handleFilter = (category: string) => {
    if (category === activeCategory) return;
    
    const nextImages = category === "ALL" 
      ? initialPhotos 
      : initialPhotos.filter(img => img.category.includes(category as any));

    filterTokenRef.current += 1;
    const currentToken = filterTokenRef.current;

    if (filterTimelineRef.current) {
      filterTimelineRef.current.kill();
      filterTimelineRef.current = null;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveCategory(category);
      setDisplayedImages(nextImages);
      return;
    }

    if (gridRef.current) {
      gsap.killTweensOf(gridRef.current);
      const currentItems = gridRef.current.querySelectorAll(".archive-item");
      if (currentItems.length > 0) {
        gsap.killTweensOf(currentItems);
      }
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (filterTokenRef.current === currentToken) {
          filterTimelineRef.current = null;
        }
      }
    });

    filterTimelineRef.current = tl;

    if (gridRef.current) {
      tl.to(gridRef.current, {
        opacity: 0,
        duration: 0.4,
        ease: "power2.inOut",
        onComplete: () => {
          if (filterTokenRef.current !== currentToken) return;

          setActiveCategory(category);
          setDisplayedImages(nextImages);
          
          requestAnimationFrame(() => {
            if (filterTokenRef.current !== currentToken) return;
            if (!gridRef.current) return;
            
            const inTl = gsap.timeline({
              onComplete: () => {
                if (filterTokenRef.current === currentToken) {
                  filterTimelineRef.current = null;
                }
              }
            });
            filterTimelineRef.current = inTl;
            
            inTl.fromTo(gridRef.current, 
              { opacity: 0 },
              { opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.1 }
            );
            
            const nextDomItems = gridRef.current.querySelectorAll(".archive-item");
            if (nextDomItems.length > 0) {
              inTl.fromTo(nextDomItems,
                { clipPath: "inset(5% 0% 5% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.out" },
                "<"
              );
            }
          });
        }
      });
    }
  };

  return (
    <>
      <RouteTheme theme="ivory" />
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
              <Link href={`/photo/${img.slug}`} className="archive-image-wrap">
                <Image 
                  src={img.src} 
                  alt={img.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="archive-image"
                />
              </Link>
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
    </>
  );
}
