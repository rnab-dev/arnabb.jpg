import { notFound } from "next/navigation";
import { getTrailBySlug, getTrailPhotos, getTrailCoverPhoto, getPublishedTrails } from "../../../lib/data/queries";
import TrailClient from "./TrailClient";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const trail = await getTrailBySlug(resolvedParams.slug);
  
  if (!trail) {
    return { title: "Not Found" };
  }
  
  return {
    title: `${trail.name} — Trails of Light`,
    description: trail.shortDescription || `A photographic expedition through ${trail.name}.`,
  };
}

export default async function TrailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  const trail = await getTrailBySlug(resolvedParams.slug);
  if (!trail) {
    notFound();
  }
  
  const photos = await getTrailPhotos(trail.id);
  const coverPhoto = await getTrailCoverPhoto(trail.id);
  
  // Look up next published trail for seamless closing navigation
  const publishedTrails = await getPublishedTrails();
  const currentIndex = publishedTrails.findIndex(t => t.id === trail.id);
  const nextTrail = currentIndex !== -1 && currentIndex < publishedTrails.length - 1
    ? publishedTrails[currentIndex + 1]
    : null;

  return (
    <TrailClient 
      trail={trail}
      photos={photos}
      coverPhoto={coverPhoto}
      nextTrail={nextTrail}
    />
  );
}
