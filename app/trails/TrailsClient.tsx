"use client";

import React, { useEffect } from "react";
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
  useEffect(() => {
    if (trailsData.length === 0) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal Text
      gsap.fromTo(".reveal-up", 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.1 }
      );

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
    });

    return () => ctx.revert();
  }, [trailsData]);

  return (
    <>
      <RouteTheme theme="paper" />
      <main className="trails-index">
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <div className="trails-header">
            <h1 className="editorial-title reveal-up" style={{ fontSize: "clamp(48px, 6vw, 96px)" }}>TRAILS</h1>
            <p className="editorial-meta reveal-up" style={{ marginTop: "var(--space-6)" }}>A PHOTOGRAPHIC RECORD OF PLACES</p>
          </div>

          {trailsData.length === 0 ? (
            <div className="trails-empty-state reveal-up">
              <h2 className="editorial-headline" style={{ fontSize: "clamp(24px, 3vw, 40px)", color: "var(--color-muted)" }}>
                The trail archive is currently being assembled.
              </h2>
              <p className="editorial-body" style={{ marginTop: "var(--space-4)" }}>
                Photographic diaries and field notes will be published soon.
              </p>
            </div>
          ) : (
            <div className="trails-list">
              {trailsData.map(({ trail, coverPhoto, photoCount }, index) => {
                // To create an asymmetric editorial feel, we vary the alignment classes based on the index.
                const isLeftAligned = index % 3 === 0;
                const isCentered = index % 3 === 1;
                const isRightAligned = index % 3 === 2;

                let alignClass = "trail-item--left";
                if (isCentered) alignClass = "trail-item--center";
                if (isRightAligned) alignClass = "trail-item--right";

                return (
                  <Link href={`/trails/${trail.slug}`} key={trail.id} className={`trail-item ${alignClass}`}>
                    <div className="trail-item-meta reveal-up">
                      <span className="editorial-meta">{(index + 1).toString().padStart(2, "0")}</span>
                      {trail.date && <span className="editorial-meta">{trail.date}</span>}
                      {trail.location && <span className="editorial-meta">{trail.location}{trail.country ? `, ${trail.country}` : ""}</span>}
                      {photoCount > 0 && <span className="editorial-meta">{photoCount} PHOTOGRAPH{photoCount > 1 ? "S" : ""}</span>}
                    </div>
                    
                    <h2 className="trail-item-title reveal-up">{trail.name}</h2>
                    
                    {coverPhoto && (
                      <div className="trail-item-image-wrap reveal-clip" data-orientation={coverPhoto.orientation}>
                        <Image 
                          src={coverPhoto.src} 
                          alt={coverPhoto.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="trail-item-image"
                        />
                      </div>
                    )}

                    {trail.shortDescription && (
                      <p className="trail-item-description reveal-up editorial-body">
                        {trail.shortDescription}
                      </p>
                    )}
                  </Link>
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
