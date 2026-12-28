"use client";

import React, { useCallback } from "react";
import Link from "next/link";
import "./footer.css";

const EXPLORE_LINKS = [
  { label: "Selected Works", href: "/work" },
  { label: "Trails", href: "/trails" },
  { label: "Journal", href: "/journal" },
  { label: "Archive", href: "/archive" },
];

const INFO_LINKS = [
  { label: "About", href: "/about" },
  { label: "Information", href: "/information" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleScrollToTop = useCallback(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <footer className="editorial-footer" aria-label="Site Footer">
      <div className="editorial-container">
        
        {/* Main Footer Grid */}
        <div className="footer-grid">
          
          {/* Section A — Brand Identity */}
          <div className="footer-brand">
            <Link href="/" className="footer-brand-title" aria-label="Trails of Light Home">
              TRAILS OF LIGHT
            </Link>
            <p className="footer-brand-description">
              An independent photographic archive and visual journal.
            </p>
            <div className="footer-brand-meta">
              <span>EST. {currentYear}</span>
              <span className="footer-meta-sep" aria-hidden="true">&bull;</span>
              <span>INDIA</span>
            </div>
          </div>

          {/* Section B — Navigation Groups */}
          <div className="footer-nav-groups">
            
            {/* Group 1: Explore */}
            <div className="footer-nav-col">
              <h3 className="footer-nav-heading">EXPLORE</h3>
              <ul className="footer-nav-list">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-nav-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Group 2: Information */}
            <div className="footer-nav-col">
              <h3 className="footer-nav-heading">INFORMATION</h3>
              <ul className="footer-nav-list">
                {INFO_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-nav-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>

        {/* Section C — Footer Closing Line */}
        <div className="footer-closing-line">
          <p className="footer-copyright">
            &copy; {currentYear} TRAILS OF LIGHT. ALL RIGHTS RESERVED.
          </p>

          <button
            type="button"
            className="footer-back-to-top"
            onClick={handleScrollToTop}
            aria-label="Back to top of page"
          >
            <span>BACK TO TOP</span>
            <span className="footer-arrow-icon" aria-hidden="true">&uarr;</span>
          </button>
        </div>

      </div>
    </footer>
  );
}
