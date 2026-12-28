"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./contact.css";

export default function ContactPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;

    const ctx = gsap.context(() => {
      const revealUps = mainRef.current?.querySelectorAll(".reveal-up");
      if (revealUps && revealUps.length > 0) {
        gsap.fromTo(revealUps, 
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.2, stagger: 0.2, ease: "power3.out", delay: 0.1 }
        );
      }
    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <>
      <RouteTheme bg="#F4D928" nav="#111111" />
      <main className="contact-page" ref={mainRef}>
      <div className="editorial-container contact-content">
        <div className="editorial-grid">
          
          <h1 className="contact-title reveal-up">
            LET'S MAKE<br />
            SOMETHING<br />
            VISIBLE.
          </h1>

          <div className="contact-details reveal-up">
            <div>
              <span style={{ opacity: 0.5, display: "block", marginBottom: "4px" }}>INQUIRIES</span>
              <a href="mailto:hello@trailsoflight.com" className="contact-link">hello@trailsoflight.com</a>
            </div>
            <div style={{ marginTop: "var(--space-8)" }}>
              <span style={{ opacity: 0.5, display: "block", marginBottom: "4px" }}>SOCIAL</span>
              <a href="#" className="contact-link" aria-label="Instagram Placeholder">INSTAGRAM (COMING SOON)</a>
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
