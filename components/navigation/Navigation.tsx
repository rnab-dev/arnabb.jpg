"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./navigation.css";

const primary = [
  { label: "Home", href: "/" },
  { label: "Selected Works", href: "/work" },
  { label: "Archive", href: "/archive" },
  { label: "Trails", href: "/trails" },
  { label: "Journal", href: "/journal" },
];

const secondary = [
  { label: "About", href: "/about" },
  { label: "Information", href: "/information" },
  { label: "Contact", href: "/contact" },
];

const allLinks = [...primary, ...secondary];

function isCurrent(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export default function Navigation({ preview = false }: { preview?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const root = document.documentElement;
    const previous = { bodyOverflow: body.style.overflow, rootOverflow: root.style.overflow, paddingRight: body.style.paddingRight };
    const scrollbarWidth = innerWidth - root.clientWidth;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previous.bodyOverflow;
      root.style.overflow = previous.rootOverflow;
      body.style.paddingRight = previous.paddingRight;
    };
  }, [open, close]);

  if (!preview && pathname.startsWith("/admin")) return null;

  return <>
    <nav className="global-nav" aria-label="Main navigation">
      <Link href="/" className="global-nav__brand" aria-label="Trails of Light, home">
        <span className="global-nav__symbol" aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT</span>
      </Link>
      <span className="global-nav__center">An independent photographic archive</span>
      <button ref={triggerRef} type="button" className="global-nav__menu" aria-expanded={open} aria-controls="global-menu-dialog" aria-label="Explore the site" onClick={() => setOpen(true)}>
        Explore <span aria-hidden="true">↗</span>
      </button>
    </nav>

    <div ref={dialogRef} id="global-menu-dialog" className={`menu-overlay${open ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Explore Trails of Light" aria-hidden={!open}>
      <div className="menu-overlay__inner">
        <header className="menu-overlay__header">
          <Link href="/" className="menu-overlay__brand" onClick={() => close(false)} aria-label="Trails of Light, home"><span className="menu-overlay__symbol" aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT</span></Link>
          <span className="menu-overlay__tag">The visual archive / Contents</span>
          <button ref={closeRef} type="button" className="menu-overlay__close" onClick={() => close()}>Close <span className="menu-overlay__close-mark" aria-hidden="true">×</span></button>
        </header>
        <div className="menu-overlay__body">
          <nav aria-label="Primary pages" className="menu-overlay__primary">
            {primary.map((item, index) => <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined} onClick={() => close(false)} className="menu-overlay__link">
              <span className="menu-overlay__number">0{index + 1}</span><span>{item.label}</span><span className="menu-overlay__arrow" aria-hidden="true">↗</span>
            </Link>)}
          </nav>
          <div className="menu-overlay__aside">
            <p>Photographs of places, people, light &amp; ordinary moments.</p>
            <nav aria-label="Information pages">
              {secondary.map((item, index) => <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined} onClick={() => close(false)} className="menu-overlay__link menu-overlay__link--secondary">
                <span className="menu-overlay__number">0{primary.length + index + 1}</span><span>{item.label}</span><span className="menu-overlay__arrow" aria-hidden="true">↗</span>
              </Link>)}
            </nav>
          </div>
        </div>
        <div className="menu-overlay__foot"><span>TRAILS OF LIGHT / INDEX</span><span>Escape to close</span></div>
      </div>
    </div>

    <noscript><nav className="public-noscript" aria-label="Pages without JavaScript">{allLinks.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></noscript>
  </>;
}
