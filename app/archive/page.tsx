import { getAllPublishedPhotos } from "../../lib/data/queries";
import ArchiveClient from "./ArchiveClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive - Arnabb",
  description: "A photographic archive of places, people, and details.",
};

export default async function ArchivePage() {
  const photos = await getAllPublishedPhotos();
  
  return <ArchiveClient initialPhotos={photos} />;
}
