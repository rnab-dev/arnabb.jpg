import { notFound } from "next/navigation";
import { getAllPublishedPhotos, getPublishedProjectBySlug } from "../../../lib/data/queries";
import { publicProject } from "../../../lib/public-project";
import ProjectDetailClient from "./ProjectDetailClient";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const [rawProject, photos] = await Promise.all([getPublishedProjectBySlug(resolvedParams.slug), getAllPublishedPhotos()]);
  const project = rawProject ? publicProject(rawProject, photos) : null;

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
  const [rawProject, photos] = await Promise.all([getPublishedProjectBySlug(resolvedParams.slug), getAllPublishedPhotos()]);
  const project = rawProject ? publicProject(rawProject, photos) : null;

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} publishedPhotos={photos} />;
}
