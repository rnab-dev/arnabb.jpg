import { notFound } from "next/navigation";
import { getTrailBySlug, getTrailPhotos, getTrailCoverPhoto } from "../../../lib/data/queries";
import TrailClient from "./TrailClient";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const trail = await getTrailBySlug(resolvedParams.slug);
  
  if (!trail) {
    return { title: "Not Found" };
  }
  
  return {
    title: `${trail.name} - Arnabb`,
    description: trail.shortDescription || "A photographic trail.",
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

  return (
    <TrailClient 
      trail={trail}
      photos={photos}
      coverPhoto={coverPhoto}
    />
  );
}
