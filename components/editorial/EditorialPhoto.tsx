import Image from "next/image";
import Link from "next/link";
import type { Photo } from "../../types";
import { photoDimensions } from "../../lib/photo-layout";

export default function EditorialPhoto({
  photo,
  caption,
  alt,
  href,
  priority = false,
  className = "",
  sizes = "(max-width: 768px) 90vw, 80vw",
}: {
  photo: Photo;
  caption?: string;
  alt?: string;
  href?: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const { width, height } = photoDimensions(photo);
  const content = (
    <Image
      src={photo.src}
      alt={alt || photo.alt || photo.title || "Photograph"}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      style={{ width: `min(100%, ${Math.round((76 * width) / height)}vh)`, height: "auto" }}
    />
  );
  return (
    <figure className={`editorial-photo ${className}`}>
      {href ? (
        <Link href={href} aria-label={`View photograph: ${photo.title || photo.alt || "untitled"}`}>
          {content}
        </Link>
      ) : (
        content
      )}
      {(caption || photo.shortCaption || photo.title) && <figcaption>{caption || photo.shortCaption || photo.title}</figcaption>}
    </figure>
  );
}
