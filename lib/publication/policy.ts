import type { Project } from "../../types";

export const PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export function isPublicationStatus(value: unknown): value is PublicationStatus {
  return typeof value === "string" && PUBLICATION_STATUSES.includes(value as PublicationStatus);
}

export function isSafeSlug(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export async function readPublicData<T>(load: () => Promise<T>, onError: (error: unknown) => void): Promise<{ items: T; available: true } | { items: null; available: false }> {
  try {
    return { items: await load(), available: true };
  } catch (error) {
    onError(error);
    return { items: null, available: false };
  }
}

/** Static series are an explicit legacy collection; any database slug owns its name. */
export function visibleProjects<T extends { slug: string; status: string }>(
  databaseProjects: T[],
  legacyProjects: Project[],
): Array<T | Project> {
  const ownedSlugs = new Set(databaseProjects.map((project) => project.slug));
  return [
    ...databaseProjects.filter((project) => project.status === "PUBLISHED"),
    ...legacyProjects.filter((project) => !ownedSlugs.has(project.slug)),
  ];
}

export function visibleProjectBySlug<T extends { slug: string; status: string }>(
  databaseProject: T | null,
  legacyProject: Project | null,
): T | Project | null {
  if (databaseProject) return databaseProject.status === "PUBLISHED" ? databaseProject : null;
  return legacyProject;
}

export function projectPhotoKeys(project: { primary?: unknown; secondaries?: unknown; storyBlocks?: unknown }): string[] {
  const keys: string[] = [];
  const add = (value: unknown) => {
    if (typeof value === "string") keys.push(value);
    else if (value && typeof value === "object") {
      const item = value as { _id?: unknown; slug?: unknown; toHexString?: () => string };
      if (typeof item.toHexString === "function") keys.push(item.toHexString());
      if (item._id) keys.push(String(item._id));
      if (typeof item.slug === "string") keys.push(item.slug);
    }
  };
  add(project.primary);
  if (Array.isArray(project.secondaries)) project.secondaries.forEach(add);
  if (Array.isArray(project.storyBlocks)) for (const block of project.storyBlocks) {
    if (!block || typeof block !== "object") continue;
    const item = block as Record<string, unknown>;
    add(item.image);
    add(item.dominant);
    add(item.supporting);
    if (Array.isArray(item.images)) item.images.forEach(add);
  }
  return [...new Set(keys)];
}

export function journalInlineSources(body: unknown): string[] {
  if (typeof body !== "string") return [];
  return [...new Set([...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]))];
}

export function validStoryBlocks(blocks: unknown): boolean {
  if (!Array.isArray(blocks)) return false;
  return blocks.every((value) => {
    if (!value || typeof value !== "object") return false;
    const block = value as Record<string, unknown>;
    const photo = (item: unknown) => {
      if (typeof item === "string") return item.length > 0;
      if (!item || typeof item !== "object") return false;
      const reference = item as { slug?: unknown; _id?: unknown };
      return (typeof reference.slug === "string" && reference.slug.length > 0) || Boolean(reference._id);
    };
    if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") return photo(block.dominant) && photo(block.supporting);
    if (block.type === "supporting-sequence") return Array.isArray(block.images) && block.images.length > 0 && block.images.every(photo);
    if (block.type === "full-width" || block.type === "centered-portrait") return photo(block.image);
    if (block.type === "image-text" || block.type === "image-text-reverse") return photo(block.image) && typeof block.text === "string";
    return false;
  });
}
