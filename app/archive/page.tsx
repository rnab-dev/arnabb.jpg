import { getPublishedPhotosWithStatus } from "../../lib/data/queries";
import EditorialUnavailable from "../../components/editorial/EditorialUnavailable";
import ArchiveClient from "./ArchiveClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive - Arnabb",
  description: "A photographic archive of places, people, and details.",
};

export default async function ArchivePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { items: photos, available } = await getPublishedPhotosWithStatus();
  if (!available) return <EditorialUnavailable label="Archive" backHref="/" />;
  const filters = await searchParams;
  const value = (key: string) => typeof filters[key] === "string" ? filters[key] as string : "";
  
  return <ArchiveClient initialPhotos={photos} initialSearch={value("q")} initialCategory={value("category")} initialFormat={value("format")} />;
}
