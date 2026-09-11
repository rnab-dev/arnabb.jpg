import { getPublishedTrails, getTrailCoverPhoto, getTrailPhotos } from "../../lib/data/queries";
import TrailsClient from "./TrailsClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trails - Arnabb",
  description: "A photographic record of places.",
};

export default async function TrailsIndexPage() {
  const publishedTrails = await getPublishedTrails();
  
  const enriched = await Promise.all(
    publishedTrails.map(async (trail) => {
      const coverPhoto = await getTrailCoverPhoto(trail.id);
      const allPhotos = await getTrailPhotos(trail.id);
      return {
        trail,
        coverPhoto,
        photoCount: allPhotos.length,
      };
    })
  );

  return <TrailsClient trailsData={enriched} />;
}
