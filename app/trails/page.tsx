import { getPublishedTrailsWithStatus, getTrailPhotos } from "../../lib/data/queries";
import TrailsClient from "./TrailsClient";
import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Trails — Trails of Light",
  description: "Photographic journeys and places wandered.",
};

export default async function TrailsIndexPage() {
  await connection();
  const { items, available } = await getPublishedTrailsWithStatus();
  const trailsData = await Promise.all(
    items.map(async (trail) => {
      const photos = await getTrailPhotos(trail.id);
      return {
        trail,
        coverPhoto: trail.coverImage ? photos.find(photo => photo.databaseId === trail.coverImage) ?? null : photos.find((photo) => photo.featured) ?? photos[0] ?? null,
        photoCount: photos.length,
      };
    }),
  );
  return <TrailsClient trailsData={trailsData} available={available} />;
}
