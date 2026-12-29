import { cache } from "react";
import { notFound } from "next/navigation";
import { getTrailBySlugWithStatus, getTrailPhotos, getPublishedTrails } from "../../../lib/data/queries";
import EditorialUnavailable from "../../../components/editorial/EditorialUnavailable";
import TrailClient from "./TrailClient";
import type { Metadata } from "next";

const loadTrail = cache(getTrailBySlugWithStatus);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const { item: trail, available } = await loadTrail(resolvedParams.slug);
  if (!available) return { title: "Trails temporarily unavailable — Trails of Light" };

  if (!trail) {
    return { title: "Not Found" };
  }

  return {
    title: `${trail.name} — Trails of Light`,
    description: trail.shortDescription || `A photographic journey through ${trail.name}.`,
  };
}

export default async function TrailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;

  const { item: trail, available } = await loadTrail(resolvedParams.slug);
  if (!available) return <EditorialUnavailable label="Trails" backHref="/trails" />;
  if (!trail) {
    notFound();
  }

  const photos = await getTrailPhotos(trail.id);
  const coverPhoto = trail.coverImage ? photos.find(photo => photo.databaseId === trail.coverImage) ?? null : photos.find((photo) => photo.featured) ?? photos[0] ?? null;
  const publishedTrails = await getPublishedTrails();
  const relatedTrails = publishedTrails
    .filter(
      (item) =>
        item.id !== trail.id &&
        item.country &&
        item.country.toLocaleLowerCase("en") === trail.country?.toLocaleLowerCase("en"),
    )
    .slice(0, 2);

  return <TrailClient trail={trail} photos={photos} coverPhoto={coverPhoto} relatedTrails={relatedTrails} />;
}
