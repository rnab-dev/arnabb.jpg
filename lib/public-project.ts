import type { Photo, Project, StoryBlock } from "../types";

/** Resolve the static exhibition layout against the current published photo set. */
export function publicProject(project: Project, publishedPhotos: Photo[]): Project | null {
  const bySlug = new Map(publishedPhotos.map(photo => [photo.slug, photo]));
  const photo = (candidate: Photo) => bySlug.get(candidate.slug);
  const primary = photo(project.primary);
  if (!primary) return null;
  const secondaries = project.secondaries.map(item => photo(item) ?? primary) as [Photo, Photo];
  const storyBlocks = (project.storyBlocks ?? []).flatMap((block): StoryBlock[] => {
    if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") {
      const dominant = photo(block.dominant);
      const supporting = photo(block.supporting);
      return dominant && supporting ? [{ ...block, dominant, supporting }] : [];
    }
    if (block.type === "supporting-sequence") {
      const images = block.images.flatMap(candidate => { const item = photo(candidate); return item ? [item] : []; });
      return images.length ? [{ ...block, images }] : [];
    }
    const image = photo(block.image);
    return image ? [{ ...block, image }] : [];
  });
  return { ...project, primary, secondaries, storyBlocks };
}
