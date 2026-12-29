"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Photo, Trail, Project } from "../../../types";
import { photoDimensions, photoRatio } from "../../../lib/photo-layout";
import PhotoGallery from "../../../components/gallery/PhotoGallery";
import Footer from "../../../components/navigation/Footer";
import "./photo-page.css";

interface Props {
  photo: Photo;
  adjacent: { previous: Photo | null; next: Photo | null };
  related: Photo[];
  project: Project | null;
  trail: Trail | null;
  returnHref: string;
}

export default function PhotoClient({ photo, adjacent, related, project, trail, returnHref }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [inspecting, setInspecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const { width, height } = photoDimensions(photo);
  const ratio = photoRatio(photo);
  const photoLocation = photo.location?.trim();
  const country = photo.country?.trim();
  const distinctCountry = country && country.toLocaleLowerCase("en") !== photoLocation?.toLocaleLowerCase("en") ? country : null;
  const place = [photoLocation, distinctCountry].filter(Boolean).join(", ");
  const fitWidth = {
    "--photo-fit-width": `${Math.round(ratio * 600)}px`,
    "--photo-fit-width-short": `${Math.round(ratio * 500)}px`,
    "--photo-fit-width-low": `${Math.round(ratio * 420)}px`,
  } as CSSProperties;
  const photoHref = (slug: string) => `/photo/${slug}?from=${encodeURIComponent(returnHref)}`;

  const closeInspection = () => {
    const dialog = dialogRef.current;
    if (document.fullscreenElement === dialog) void document.exitFullscreen();
    if (dialog?.open) dialog.close();
    setInspecting(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setInspecting(false);
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && dialog.open) dialog.close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!dialog.open) return;
      const target = event.key === "ArrowLeft" ? adjacent.previous : event.key === "ArrowRight" ? adjacent.next : null;
      if (target) { event.preventDefault(); router.push(photoHref(target.slug)); }
    };
    dialog.addEventListener("close", onClose);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      dialog.removeEventListener("close", onClose);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("keydown", onKeyDown);
      if (document.fullscreenElement === dialog) void document.exitFullscreen();
    };
  }, [adjacent.previous, adjacent.next, returnHref, router]);

  const openInspection = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    setInspecting(true);
    if (dialog.requestFullscreen) void dialog.requestFullscreen().catch(() => {});
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/photo/${photo.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { setCopied(false); }
  };

  return <>
    <main className="photo-page" style={fitWidth}>
      <div className="publication-container">
        <div className="publication-kicker"><span>Photograph / {String(photo.sortOrder).padStart(2, "0")}</span><Link href={returnHref}>{returnHref.startsWith("/work/") ? "Back to series" : returnHref.startsWith("/trails/") ? "Back to trail" : returnHref.startsWith("/journal/") ? "Back to essay" : "Back to archive"} ↗</Link></div>
        <header className="photo-page__header"><div><h1>{photo.title}</h1><p>{[place, photo.year].filter(Boolean).join(" · ")}</p></div><span>{photo.category?.[0] || "Photograph"}</span></header>
        <figure className="photo-page__figure">
          <div className="photo-page__image" style={{ aspectRatio: `${width} / ${height}` }}><Image src={photo.src} alt={photo.alt || photo.title} fill loading="eager" fetchPriority="high" sizes="(max-width: 600px) 90vw, (max-width: 1024px) 85vw, 80vw" /></div>
          <figcaption><span>{photo.shortCaption || photo.title}</span><button ref={triggerRef} type="button" onClick={openInspection} aria-haspopup="dialog" aria-expanded={inspecting}>Inspect fullscreen ↗</button></figcaption>
        </figure>

        <div className="photo-page__information">
          <div className="photo-page__description">{photo.description && <p>{photo.description}</p>}{photo.photographerNote && <blockquote>{photo.photographerNote}</blockquote>}</div>
          <dl>{photoLocation && <div><dt>Location</dt><dd>{photoLocation}</dd></div>}{distinctCountry && <div><dt>Country</dt><dd>{distinctCountry}</dd></div>}{photo.year && <div><dt>Year</dt><dd>{photo.year}</dd></div>}{photo.category?.length > 0 && <div><dt>Subjects</dt><dd>{photo.category.join(", ")}</dd></div>}{photo.tags?.length > 0 && <div><dt>Tags</dt><dd>{photo.tags.join(", ")}</dd></div>}</dl>
        </div>
        <div className="photo-page__actions"><button type="button" onClick={copyLink} aria-live="polite">{copied ? "Link copied" : "Copy photograph link ↗"}</button>{project && <Link href={`/work/${project.slug}`}>Part of {project.title} ↗</Link>}{trail && <Link href={`/trails/${trail.slug}`}>From {trail.name} ↗</Link>}</div>

        <nav className="photo-page__navigation" aria-label="Photograph navigation"><div>{adjacent.previous && <Link href={photoHref(adjacent.previous.slug)}><span>← Previous</span><strong>{adjacent.previous.title}</strong></Link>}</div><Link className="photo-page__return" href={returnHref}>{returnHref.startsWith("/work/") ? "All photographs in the series" : returnHref.startsWith("/trails/") ? "Return to trail" : returnHref.startsWith("/journal/") ? "Return to essay" : "Return to archive"} ↗</Link><div>{adjacent.next && <Link href={photoHref(adjacent.next.slug)}><span>Next →</span><strong>{adjacent.next.title}</strong></Link>}</div></nav>

        {related.length > 0 && <section className="photo-page__related" aria-labelledby="related-title"><div className="publication-kicker"><span>Keep looking</span><span>Related photographs</span></div><h2 id="related-title">Elsewhere in <em>the archive.</em></h2><PhotoGallery photos={related} returnHref={returnHref} label="Related photographs" compact /></section>}
      </div>
    </main>
    <Footer />

    <dialog ref={dialogRef} className="photo-inspection" aria-label={`Inspect ${photo.title}`}>
      <div className="photo-inspection__bar"><span>{photo.title}</span><button type="button" onClick={closeInspection}>Close <span aria-hidden="true">×</span></button></div>
      <div className="photo-inspection__image">{inspecting && <Image src={photo.src} alt={photo.alt || photo.title} fill sizes="100vw" />}</div>
      <nav className="photo-inspection__navigation" aria-label="Fullscreen photograph navigation"><span>{adjacent.previous ? <Link href={photoHref(adjacent.previous.slug)}>← Previous</Link> : null}</span><span>{adjacent.next ? <Link href={photoHref(adjacent.next.slug)}>Next →</Link> : null}</span></nav>
    </dialog>
  </>;
}
