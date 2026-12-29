import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Photo } from "../../../types";
import { getPublishedPhotosWithStatus, getPublishedProjectById, getPublishedProjectBySlug, getTrailById } from "../../../lib/data/queries";
import { projects } from "../../../lib/data/projects";
import { publicProject } from "../../../lib/public-project";
import { projectPhotoKeys } from "../../../lib/publication/policy";
import EditorialUnavailable from "../../../components/editorial/EditorialUnavailable";
import PhotoClient from "./PhotoClient";

const loadPublishedPhotos = cache(getPublishedPhotosWithStatus);

function relatedTo(photo: Photo, photos: Photo[]) {
  return photos.filter(candidate => candidate.slug !== photo.slug && (
    (photo.projectId && candidate.projectId === photo.projectId) ||
    (photo.trailId && candidate.trailId === photo.trailId) ||
    candidate.category?.some(category => photo.category?.includes(category)) ||
    candidate.tags?.some(tag => photo.tags?.includes(tag))
  )).slice(0, 3);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const photo = (await loadPublishedPhotos()).items.find(item => item.slug === slug);
  if (!photo) return { title: "Photograph not found — Trails of Light" };
  return { title: `${photo.title} — Trails of Light`, description: photo.description || photo.shortCaption || "A photograph from the archive." };
}

export default async function PhotoPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const requestedFrom = (await searchParams).from;
  const from = typeof requestedFrom === "string" ? requestedFrom : "";
  const returnHref = /^\/archive(?:\?[A-Za-z0-9%=&+._-]*)?$/.test(from) || /^\/(?:work|trails|journal)\/[a-z0-9-]+$/.test(from) ? from : "/archive";
  const result = await loadPublishedPhotos();
  if (!result.available) return <EditorialUnavailable label="Archive" backHref="/archive" />;
  const photos = result.items;
  const index = photos.findIndex(item => item.slug === slug);
  if (index < 0) notFound();
  const photo = photos[index];
  const adjacent = photos.length < 2 ? { previous: null, next: null } : { previous: photos[(index - 1 + photos.length) % photos.length], next: photos[(index + 1) % photos.length] };
  const related = relatedTo(photo, photos);
  const legacy = photo.projectId ? projects.find(item => String(item.id) === String(photo.projectId)) : null;
  const rawProject = legacy ? await getPublishedProjectBySlug(legacy.slug) : photo.projectId ? await getPublishedProjectById(String(photo.projectId)) : null;
  const project = rawProject && projectPhotoKeys(rawProject).includes(photo.slug) ? publicProject(rawProject, photos) : null;
  const linkedTrail = photo.trailId ? await getTrailById(photo.trailId) : null;
  const trail = linkedTrail?.published ? linkedTrail : null;
  return <PhotoClient photo={photo} adjacent={adjacent} related={related} project={project} trail={trail} returnHref={returnHref} />;
}
