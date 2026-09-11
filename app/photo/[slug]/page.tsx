import { notFound } from "next/navigation";
import { getPhotoBySlug, getAdjacentPhotos, getRelatedPhotos, getTrailById } from "../../../lib/data/queries";
import { projects } from "../../../lib/data/projects";
import PhotoClient from "./PhotoClient";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const photo = await getPhotoBySlug(resolvedParams.slug);
  
  if (!photo) {
    return { title: "Not Found" };
  }
  
  return {
    title: `${photo.title} - Arnabb`,
    description: photo.description || photo.shortCaption || "A photograph.",
  };
}

export default async function PhotoPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  const photo = await getPhotoBySlug(resolvedParams.slug);
  
  if (!photo) {
    notFound();
  }

  const adjacent = await getAdjacentPhotos(resolvedParams.slug);
  const related = await getRelatedPhotos(resolvedParams.slug);
  
  const project = photo.projectId ? projects.find(p => p.id === photo.projectId) || null : null;
  const trail = photo.trailId ? await getTrailById(photo.trailId) : null;

  return (
    <PhotoClient 
      photo={photo}
      adjacent={adjacent}
      related={related}
      project={project}
      trail={trail}
    />
  );
}
