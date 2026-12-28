import React from "react";
import { notFound } from "next/navigation";
import { getPublishedProjectBySlug } from "../../../lib/data/queries";
import ProjectDetailClient from "./ProjectDetailClient";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const project = await getPublishedProjectBySlug(resolvedParams.slug);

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
  const project = await getPublishedProjectBySlug(resolvedParams.slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} />;
}
