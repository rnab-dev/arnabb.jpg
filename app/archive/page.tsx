import { getAllPublishedPhotos } from "../../lib/data/queries";
import ArchiveClient from "./ArchiveClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive - Arnabb",
  description: "A photographic archive of places, people, and details.",
};

export default async function ArchivePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const photos = await getAllPublishedPhotos();
  const filters = await searchParams;
  const value = (key: string) => typeof filters[key] === "string" ? filters[key] as string : "";
  
  return <ArchiveClient initialPhotos={photos} initialSearch={value("q")} initialCategory={value("category")} initialFormat={value("format")} />;
}
