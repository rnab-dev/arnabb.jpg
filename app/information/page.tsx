"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./information.css";

export default function InformationPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const revealUps = mainRef.current?.querySelectorAll(".reveal-up");
      if (revealUps && revealUps.length > 0) {
        gsap.to(revealUps, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
          delay: 0.1
        });
      }

      const images = mainRef.current?.querySelectorAll<HTMLElement>(".reveal-clip") || [];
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
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.5, ease: "power3.inOut" }
        );
        
        if (img) {
          tl.fromTo(img,
            { scale: 1.05 },
            { scale: 1, duration: 1.5, ease: "power3.inOut" },
            "<"
          );
        }
      });
    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <>
      <RouteTheme theme="black" />
      <main className="info-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <header className="info-header reveal-up">
            <h1 className="info-title">INFORMATION</h1>
          </header>

          <section className="info-section">
            <h2 className="info-section-title reveal-up">THE ARCHIVE</h2>
            <div className="info-section-content reveal-up">
              <p>
                Trails of Light functions as an evolving photographic archive. Rather than presenting isolated works, the intention is to build a cumulative map of observations over time, organized by light, geometry, and environment.
              </p>
            </div>
          </section>

          <div className="info-image-full reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2055.jpg" 
              alt="Structure"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 80vw"
              className="info-image"
            />
          </div>

          <section className="info-section">
            <h2 className="info-section-title reveal-up">CATEGORIES</h2>
            <div className="info-section-content reveal-up">
              <ul className="info-list">
                <li><span>OBSERVATIONS</span><span>Everyday moments and places</span></li>
                <li><span>LIGHT STUDIES</span><span>Landscape as meditation</span></li>
                <li><span>ARCHITECTURAL DETAILS</span><span>Geometry of the built environment</span></li>
              </ul>
            </div>
          </section>

          <section className="info-section">
            <h2 className="info-section-title reveal-up">AVAILABILITY</h2>
            <div className="info-section-content reveal-up">
              <p>
                [ARE PRINTS AVAILABLE? YES/NO: State whether prints are available for purchase or if the archive is currently digital-only.]
              </p>
              <p>
                [ARE YOU ACCEPTING COMMISSIONS? YES/NO: State if you are open to editorial, architectural, or commercial commissions.]
              </p>
            </div>
          </section>

          <div className="info-image-split reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2494.JPG" 
              alt="Silhouette"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="info-image"
            />
          </div>

          <section className="info-section">
            <h2 className="info-section-title reveal-up">CONTACT</h2>
            <div className="info-section-content reveal-up">
              <ul className="info-list" style={{ borderBottom: "none" }}>
                <li>
                  <span>EMAIL</span>
                  <a href="mailto:[YOUR EMAIL]" className="info-link">[YOUR EMAIL]</a>
                </li>
                <li>
                  <span>INSTAGRAM</span>
                  <a href="[YOUR SOCIAL LINK]" target="_blank" rel="noreferrer" className="info-link">[YOUR INSTAGRAM HANDLE]</a>
                </li>
              </ul>
            </div>
          </section>

          <section className="info-section">
            <h2 className="info-section-title reveal-up">COPYRIGHT</h2>
            <div className="info-section-content reveal-up">
              <p>
                All photographs and content are the exclusive property of Arnab Pradhan.
                [ANY SPECIFIC RESTRICTIONS: e.g., Images may not be reproduced, copied, or used without written permission.]
              </p>
            </div>
          </section>

          <div className="info-image-full reveal-clip" style={{ marginTop: 0 }}>
            <Image 
              src="/images/portfolio/IMG_2270.jpg" 
              alt="Glow"
              fill
              sizes="(max-width: 1024px) 100vw, 80vw"
              className="info-image"
            />
          </div>

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
