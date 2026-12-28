"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./navigation.css";

interface NavLinkItem {
  label: string;
  href: string;
  number: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/", number: "01" },
  { label: "Selected Works", href: "/work", number: "02" },
  { label: "Trails", href: "/trails", number: "03" },
  { label: "Journal", href: "/journal", number: "04" },
  { label: "Archive", href: "/archive", number: "05" },
  { label: "About", href: "/about", number: "06" },
  { label: "Information", href: "/information", number: "07" },
  { label: "Contact", href: "/contact", number: "08" },
];

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const isWanderingHome = pathname === "/";
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close menu and unlock body scroll
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    // Return focus to menu trigger
    triggerRef.current?.focus();
  }, []);

  // Open menu and lock body scroll
  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }
  }, []);

  // Focus close button when menu opens
  useEffect(() => {
    if (isMenuOpen) {
      // Small timeout to allow transition to start
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isMenuOpen]);

  // Always close menu and unlock body scroll when route changes
  useEffect(() => {
    setIsMenuOpen(false);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
  }, [pathname]);

  // Handle ESC key and focus trapping inside open menu
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  // Cleanup body scroll if component unmounts while menu is open
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
    };
  }, []);

  // Do not render the public navigation over the admin shell
  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* Top Global Navigation Bar */}
      <nav className={`global-nav${isWanderingHome ? " global-nav--wandering" : ""}`} aria-label="Main Navigation">
        <Link href="/" className="global-nav__brand" aria-label="Trails of Light — Home">
          {isWanderingHome ? <><span className="global-nav__symbol" aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT</span></> : "TRAILS OF LIGHT"}
        </Link>

        <div className="global-nav__center" aria-hidden="true">
          {isWanderingHome ? "An independent photographic archive" : "PHOTOGRAPHY"}
        </div>

        <button 
          ref={triggerRef}
          className="global-nav__menu" 
          type="button"
          onClick={openMenu}
          aria-expanded={isMenuOpen}
          aria-controls="global-menu-dialog"
          aria-label="Open navigation menu"
        >
          {isWanderingHome ? <>Explore <span aria-hidden="true">↗</span></> : "MENU"}
        </button>
      </nav>

      {/* Fullscreen Editorial Menu Overlay */}
      <div 
        ref={dialogRef}
        id="global-menu-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation"
        className={`menu-overlay${isWanderingHome ? " menu-overlay--wandering" : ""} ${isMenuOpen ? "is-open" : ""}`}
      >
        {/* Overlay Header Bar */}
        <header className="menu-overlay__header">
          <Link 
            href="/" 
            className="menu-overlay__brand" 
            onClick={closeMenu}
            aria-label="Trails of Light Home"
          >
            {isWanderingHome ? <><span className="global-nav__symbol" aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT</span></> : "TRAILS OF LIGHT"}
          </Link>

          <div className="menu-overlay__tag" aria-hidden="true">
            INDEX OF WORKS &amp; STORIES
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="menu-overlay__close"
            onClick={closeMenu}
            aria-label="Close navigation"
          >
            <span className="menu-overlay__close-text">CLOSE</span>
            <span className="menu-overlay__close-icon" aria-hidden="true">&times;</span>
          </button>
        </header>

        {/* Overlay Main Body */}
        <div className="menu-overlay__body">
          <div className="editorial-container">
            <div className="menu-overlay__grid">
              
              {/* Primary Navigation Links */}
              <nav className="menu-overlay__nav" aria-label="Primary Navigation">
                <ul className="menu-nav-list">
                  {NAV_LINKS.map((link) => {
                    const isExact = pathname === link.href;
                    const isSubRoute = link.href !== "/" && pathname?.startsWith(link.href);
                    const isActive = isExact || isSubRoute;

                    return (
                      <li key={link.href} className="menu-nav-item">
                        <Link 
                          href={link.href} 
                          className={`menu-nav-link ${isActive ? "is-active" : ""}`}
                          onClick={closeMenu}
                        >
                          <span className="menu-nav-num" aria-hidden="true">
                            {link.number}
                          </span>
                          <span className="menu-nav-label">
                            {link.label}
                          </span>
                          {isActive && (
                            <span className="menu-nav-indicator" aria-label="Current page">
                              &bull; CURRENT
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Curatorial Sidebar (Editorial Context) */}
              <aside className="menu-overlay__sidebar" aria-label="About Trails of Light">
                <div className="menu-sidebar-meta">
                  <span className="editorial-meta">VISUAL ARCHIVE</span>
                  <p className="menu-sidebar-description">
                    An independent photographic archive and visual journal documenting places, people, architecture, landscapes, light, and fleeting moments.
                  </p>
                </div>

                <div className="menu-sidebar-details">
                  <div className="menu-detail-row">
                    <span className="editorial-meta">EDITION</span>
                    <span className="menu-detail-val">EST. 2026</span>
                  </div>
                  <div className="menu-detail-row">
                    <span className="editorial-meta">DISPATCHES</span>
                    <span className="menu-detail-val">INDIA</span>
                  </div>
                  <div className="menu-detail-row">
                    <span className="editorial-meta">INQUIRIES</span>
                    <Link href="/contact" className="menu-detail-val menu-detail-link" onClick={closeMenu}>
                      CONTACT PAGE &rarr;
                    </Link>
                  </div>
                </div>
              </aside>

            </div>
          </div>
        </div>

        {/* Overlay Footer Bar */}
        <footer className="menu-overlay__footer">
          <div className="editorial-container menu-footer-inner">
            <span className="menu-footer-copyright">
              &copy; {currentYear} TRAILS OF LIGHT &mdash; ALL RIGHTS RESERVED
            </span>
            <span className="menu-footer-hint" aria-hidden="true">
              PRESS ESC TO CLOSE
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}
