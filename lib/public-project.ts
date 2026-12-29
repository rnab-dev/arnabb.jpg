import type { Photo, Project, StoryBlock } from "../types";

/** Resolve the static exhibition layout against the current published photo set. */
export function publicProject(project: Project, publishedPhotos: Photo[]): Project | null {
  const bySlug = new Map(publishedPhotos.filter(photo => photo.published).map(photo => [photo.slug, photo]));
  const photo = (candidate: Photo | null | undefined) => candidate?.slug ? bySlug.get(candidate.slug) : undefined;
  const primary = photo(project.primary);
  if (!primary) return null;
  const secondaries = [photo(project.secondaries?.[0]) ?? primary, photo(project.secondaries?.[1]) ?? primary] as [Photo, Photo];
  const storyBlocks = (project.storyBlocks ?? []).flatMap((block): StoryBlock[] => {
    if (!block || typeof block !== "object") return [];
    if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") {
      const dominant = photo(block.dominant);
      const supporting = photo(block.supporting);
      return dominant && supporting ? [{ ...block, dominant, supporting }] : [];
    }
    if (block.type === "supporting-sequence") {
      const images = (Array.isArray(block.images) ? block.images : []).flatMap(candidate => { const item = photo(candidate); return item ? [item] : []; });
      return images.length ? [{ ...block, images }] : [];
    }
    const image = photo(block.image);
    return image ? [{ ...block, image }] : [];
  });
  return { ...project, primary, secondaries, storyBlocks };
}
