import { notFound } from "next/navigation";
import { getPublishedPhotosWithStatus, getPublishedProjectBySlugWithStatus } from "../../../lib/data/queries";
import EditorialUnavailable from "../../../components/editorial/EditorialUnavailable";
import { publicProject } from "../../../lib/public-project";
import ProjectDetailClient from "./ProjectDetailClient";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const [projectResult, photoResult] = await Promise.all([getPublishedProjectBySlugWithStatus(resolvedParams.slug), getPublishedPhotosWithStatus()]);
  const project = projectResult.item && photoResult.available ? publicProject(projectResult.item, photoResult.items) : null;

  if (!project) {
    return { title: "Not Found — Trails of Light" };
  }

  return {
    title: `${project.title} — Selected Works — Trails of Light`,
    description: project.description || `Exhibition of ${project.title}.`,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const [projectResult, photoResult] = await Promise.all([getPublishedProjectBySlugWithStatus(resolvedParams.slug), getPublishedPhotosWithStatus()]);
  if (!projectResult.available || !photoResult.available) return <EditorialUnavailable label="Selected Works" backHref="/work" />;
  const photos = photoResult.items;
  const project = projectResult.item ? publicProject(projectResult.item, photos) : null;

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} publishedPhotos={photos} />;
}
