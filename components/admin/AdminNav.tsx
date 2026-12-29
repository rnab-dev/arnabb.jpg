"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "../../app/admin/actions";

const sections = [
  { label: "Overview", href: "/admin" },
  { label: "Media Library", href: "/admin/photos" },
  { label: "Homepage", href: "/admin/homepage" },
  { label: "Series", href: "/admin/projects" },
  { label: "Trails", href: "/admin/trails" },
  { label: "Journal", href: "/admin/journal" },
  { label: "Publishing", href: "/admin/publishing" },
  { label: "Metadata", href: "/admin/metadata" },
];

export default function AdminNav({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [open]);
  const active = (href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
  const section = sections.find(item => active(item.href))?.label ?? "Studio";
  return <>
    <a className="studio-skip" href="#admin-content">Skip to workspace</a>
    <header className="studio-mobile-bar">
      <Link href="/admin">✳ Studio</Link>
      <button ref={toggle} type="button" aria-expanded={open} aria-controls="studio-sidebar" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
    </header>
    <aside id="studio-sidebar" className={`studio-sidebar${open ? " is-open" : ""}`}>
      <Link href="/admin" className="studio-brand"><span aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT<small>Editorial Studio</small></span></Link>
      <nav aria-label="Studio sections">
        <p className="studio-nav-label">Studio</p>
        {sections.map((item, index) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={active(item.href) ? "page" : undefined}><span aria-hidden="true">0{index + 1}</span>{item.label}</Link>)}
      </nav>
      <div className="studio-account">
        <Link href="/" target="_blank" rel="noopener noreferrer">View publication ↗</Link>
        <span className="studio-account-email">{userEmail}</span>
        <form action={logoutAction}><button type="submit">Sign out ↗</button></form>
      </div>
    </aside>
    <div className="studio-context"><span>Editorial Studio / {section}</span><span>Private workspace</span></div>
  </>;
}
