"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "../../app/admin/actions";

interface AdminNavProps {
  userEmail: string;
}

export default function AdminNav({ userEmail }: AdminNavProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu when pathname changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { label: "Dashboard", href: "/admin", exact: true },
    { label: "Photos", href: "/admin/photos", exact: false },
    { label: "Projects", href: "/admin/projects", exact: false },
    { label: "Trails", href: "/admin/trails", exact: false },
    { label: "Journal", href: "/admin/journal", exact: false },
  ];

  const isActive = (item: { href: string; exact: boolean }) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  return (
    <header className="editorial-admin-header">
      <div className="editorial-admin-bar">
        {/* Brand */}
        <div className="editorial-admin-brand">
          <Link href="/admin" className="editorial-brand-link">
            <span className="editorial-brand-title">TRAILS OF LIGHT</span>
            <span className="editorial-brand-badge">STUDIO</span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="editorial-admin-nav" aria-label="Editorial Studio Navigation">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`editorial-nav-item ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <span className="nav-item-indicator" aria-hidden="true" />
                <span className="nav-item-text">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Actions / Site Link */}
        <div className="editorial-admin-meta">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-view-site-link"
            title="Open public website in a new tab"
          >
            <span>Live Archive</span>
            <span className="arrow-icon" aria-hidden="true">↗</span>
          </Link>

          <div className="editorial-admin-divider-v" aria-hidden="true" />

          <div className="editorial-user-profile">
            <span className="editorial-user-dot" aria-hidden="true" />
            <span className="editorial-user-email" title={userEmail}>
              {userEmail}
            </span>
          </div>

          <form action={logoutAction} className="editorial-logout-form">
            <button
              type="submit"
              className="editorial-logout-btn"
              title="Sign out of Editorial Studio"
            >
              Sign Out
            </button>
          </form>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className={`editorial-mobile-toggle ${mobileMenuOpen ? "open" : ""}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <span className="toggle-bar top" />
            <span className="toggle-bar bottom" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="editorial-mobile-drawer" role="dialog" aria-modal="true">
          <nav className="editorial-mobile-nav">
            <div className="mobile-nav-header">
              <span className="mobile-nav-label">EDITORIAL SECTIONS</span>
            </div>
            {navItems.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`editorial-mobile-nav-item ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="mobile-item-title">{item.label}</span>
                  {active && <span className="mobile-active-tag">ACTIVE</span>}
                </Link>
              );
            })}

            <div className="mobile-drawer-footer">
              <div className="mobile-user-info">
                <span className="mobile-user-label">SIGNED IN AS</span>
                <span className="mobile-user-email">{userEmail}</span>
              </div>
              <div className="mobile-actions-row">
                <Link
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-view-site"
                >
                  Live Archive ↗
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="mobile-logout-btn">
                    Sign Out
                  </button>
                </form>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

