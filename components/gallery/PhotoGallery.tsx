"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Photo } from "../../types";
import { photoDimensions, photoRatio } from "../../lib/photo-layout";
import "./photo-gallery.css";

const PAGE_SIZE = 72;

interface Props {
  photos: Photo[];
  returnHref: string;
  label?: string;
  priorityFirst?: boolean;
  compact?: boolean;
}

export default function PhotoGallery({ photos, returnHref, label = "Photographs", priorityFirst = false, compact = false }: Props) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [photos]);
  const visible = photos.slice(0, limit);
  const targetHeight = photos.length <= 6 ? 232 : 286;

  return <>
    <ul className={`photo-gallery${compact ? " photo-gallery--compact" : ""}`} aria-label={label}>
      {visible.map((photo, index) => {
        const { width, height } = photoDimensions(photo);
        const ratio = photoRatio(photo);
        const style = {
          "--photo-ratio": ratio,
          "--photo-aspect": `${width} / ${height}`,
          "--photo-basis": `${Math.round(ratio * targetHeight)}px`,
          "--photo-basis-tablet": `${Math.round(ratio * 230)}px`,
          "--photo-compact-width": `${Math.round(ratio * 180)}px`,
          "--photo-compact-width-mobile": `${Math.round(ratio * 130)}px`,
        } as CSSProperties;
        const href = `/photo/${photo.slug}?from=${encodeURIComponent(returnHref)}`;
        return <li className="photo-gallery__item" key={photo.id || photo.slug} style={style}>
          <Link href={href} className="photo-gallery__link" aria-label={`View photograph: ${photo.title || photo.alt || "Untitled"}`}>
            <span className="photo-gallery__image">
              <Image src={photo.src} alt={photo.alt || photo.title || "Photograph"} fill loading={priorityFirst && index === 0 ? "eager" : "lazy"} fetchPriority={priorityFirst && index === 0 ? "high" : undefined} sizes={compact ? "(max-width: 600px) 55vw, 24vw" : "(max-width: 600px) 90vw, (max-width: 1024px) 46vw, 35vw"} className="photo-gallery__img" />
            </span>
            <span className="photo-gallery__caption"><span>{photo.title || photo.shortCaption || "Photograph"}</span><span>{String(index + 1).padStart(2, "0")} ↗</span></span>
          </Link>
        </li>;
      })}
    </ul>
    {limit < photos.length && <div className="photo-gallery__more"><button type="button" onClick={() => setLimit(value => value + PAGE_SIZE)}>Show more photographs <span aria-hidden="true">↘</span></button><span>{visible.length} / {photos.length}</span></div>}
  </>;
}
