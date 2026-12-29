import type { Photo, Project, StoryBlock } from "../types";

// Verified display dimensions from existing sources, accounting for EXIF rotation.
// Layout only; stored records remain unchanged.
const verifiedSourceDimensions: Record<string, { width: number; height: number }> = {
  "structure-2055": { width: 3791, height: 2843 },
  "expanse-2740": { width: 4284, height: 5712 },
};

/** A layout fallback only; source metadata is never changed. */
export function photoDimensions(photo: Photo) {
  if (verifiedSourceDimensions[photo.slug]) return verifiedSourceDimensions[photo.slug];
  const width = Number(photo.width);
  const height = Number(photo.height);
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return { width, height };
  }
  if (photo.orientation?.startsWith("portrait")) return { width: 3, height: 4 };
  if (photo.orientation === "square") return { width: 1, height: 1 };
  return { width: 3, height: 2 };
}

export function photoRatio(photo: Photo) {
  const { width, height } = photoDimensions(photo);
  return width / height;
}

export function projectPhotographs(project: Project, publishedPhotos: Photo[] = [], includeUnpublished = false): Photo[] {
  const ordered: Photo[] = [];
  const seen = new Set<string>();
  const add = (photo?: Photo) => {
    if (photo?.src && (photo.published || includeUnpublished) && !seen.has(photo.slug)) {
      seen.add(photo.slug);
      ordered.push(photo);
    }
  };
  add(project.primary);
  for (const block of project.storyBlocks ?? []) {
    if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") {
      add(block.dominant);
      add(block.supporting);
    } else if (block.type === "supporting-sequence") {
      block.images.forEach(add);
    } else {
      add(block.image);
    }
  }
  project.secondaries?.forEach(add);
  for (const photo of publishedPhotos) {
    if (String(photo.projectId) === String(project.id)) add(photo);
  }
  return ordered;
}

export function storyBlockPhotographs(block: StoryBlock): Photo[] {
  if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") return [block.dominant, block.supporting];
  if (block.type === "supporting-sequence") return block.images;
  return [block.image];
}
