import { getPublishedTrails, getTrailCoverPhoto, getTrailPhotos } from "../../lib/data/queries";
import TrailsClient from "./TrailsClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trails - Arnabb",
  description: "A photographic record of places.",
};

export default async function TrailsIndexPage() {
  try {
    const publishedTrails = await getPublishedTrails();
    
    const enriched = await Promise.all(
      publishedTrails.map(async (trail) => {
        try {
          const coverPhoto = await getTrailCoverPhoto(trail.id);
          const allPhotos = await getTrailPhotos(trail.id);
          return {
            trail,
            coverPhoto,
            photoCount: allPhotos.length,
          };
        } catch {
          return {
            trail,
            coverPhoto: null,
            photoCount: 0,
          };
        }
      })
    );

    return <TrailsClient trailsData={enriched} />;
  } catch (error) {
    console.error("Failed to load trails:", error);
    return <TrailsClient trailsData={[]} />;
  }
}
