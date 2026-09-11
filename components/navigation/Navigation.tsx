"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./navigation.css";

import { usePathname } from "next/navigation";

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Initial nav color is light (for the dark Hero)
    // The heroScroll.ts timeline will smoothly scrub this to #111111 as the user scrolls into the ArchiveIntro
    document.body.style.setProperty("--nav-color", "#f3f1eb");

  }, []);

  // Handle ESC key to close menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  // Do not render the public navigation over the admin shell
  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <nav className="global-nav" aria-label="Main Navigation">
        <Link href="/" className="global-nav__brand" aria-label="Trails of Light Home">
          TRAILS OF LIGHT
        </Link>
        <div className="global-nav__center">
          PHOTOGRAPHY
        </div>
        <button 
          className="global-nav__menu" 
          type="button"
          onClick={() => setIsMenuOpen(true)}
        >
          MENU
        </button>
      </nav>

      <div className={`menu-overlay ${isMenuOpen ? "is-open" : ""}`}>
        <nav className="menu-overlay__nav">
          <Link href="/" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link href="/work" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Selected Works</Link>
          <Link href="/trails" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Trails</Link>
          <Link href="/journal" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Journal</Link>
          <Link href="/archive" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Archive</Link>
          <Link href="/about" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>About</Link>
          <Link href="/information" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Information</Link>
          <Link href="/contact" className="menu-overlay__link" onClick={() => setIsMenuOpen(false)}>Contact</Link>
        </nav>
      </div>
    </>
  );
}
