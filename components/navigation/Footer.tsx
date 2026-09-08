import React from "react";
import Link from "next/link";
import "./footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="editorial-footer reveal-up">
      <div className="editorial-container">
        <div className="footer-grid">
          
          <div className="footer-brand">
            <div>TRAILS OF LIGHT</div>
            <div style={{ opacity: 0.6, marginTop: "var(--space-2)" }}>INDIA</div>
          </div>

          <nav className="footer-nav">
            <Link href="/work" className="footer-link">WORK</Link>
            <Link href="/archive" className="footer-link">ARCHIVE</Link>
            <Link href="/about" className="footer-link">ABOUT</Link>
            <Link href="/contact" className="footer-link">CONTACT</Link>
          </nav>

          <div className="footer-meta">
            &copy; {currentYear} ALL RIGHTS RESERVED
          </div>

        </div>
      </div>
    </footer>
  );
}
