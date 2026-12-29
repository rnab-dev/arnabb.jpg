import Homepage from "../db/models/Homepage";
import { configurationReferences } from "../homepage/config";
import ProjectModel from "../db/models/Project";
import TrailModel from "../db/models/Trail";
import JournalEntryModel from "../db/models/JournalEntry";
import PhotoModel from "../db/models/Photo";
import { projects as legacy } from "../data/projects";
import type { PhotoReference } from "../../app/admin/(dashboard)/photos/actions";

/** Inspect nested snapshots as well as ObjectId references, without trusting reverse links. */
export function containsPhoto(value: unknown, photo: { _id: unknown; slug: string; src: string }, depth = 0): boolean {
  if (depth > 30 || value == null) return false;
  if (typeof value === "string") return value === String(photo._id) || value === photo.slug || value === photo.src || value.includes(`](${photo.src})`) || value.toLowerCase() === `photo:${String(photo._id).toLowerCase()}` || value.toLowerCase().includes(`](photo:${String(photo._id).toLowerCase()})`);
  if (typeof value !== "object") return false;
  if (String(value) === String(photo._id)) return true;
  return Object.values(value).some(item => containsPhoto(item, photo, depth + 1));
}

export async function inspectPhotoReferences(photo: { _id: unknown; slug: string; src: string; featured?: boolean; filename?: string; projectId?: unknown; trailId?: unknown }): Promise<PhotoReference[]> {
  const [projects, trails, journal] = await Promise.all([
    ProjectModel.find().lean(), TrailModel.find().lean(), JournalEntryModel.find().lean(),
  ]);
  const refs: PhotoReference[] = [];
  const homepage = await Homepage.findById("homepage").lean();
  for (const state of ["draft", "published", "previousPublished"] as const) {
    if (configurationReferences(homepage?.[state], "photo", photo.slug)) refs.push({ type: "HOMEPAGE", id: "homepage", title: `Homepage (${state})`, slug: "", status: state, roles: ["curated photograph"] });
  }
  for (const [type, records] of [["PROJECT", projects], ["TRAIL", trails], ["JOURNAL", journal]] as const) {
    for (const record of records) if (containsPhoto(record, photo)) refs.push({ type, id: String(record._id), title: `${"title" in record ? record.title : record.name} (${record.status})`, slug: record.slug, status: record.status, roles: Object.entries(record).filter(([key, value]) => key !== "_id" && containsPhoto(value, photo)).map(([key]) => key) });
  }
  for (const project of legacy) if (containsPhoto(project, photo)) refs.push({ type: "LEGACY", id: String(project.id), title: project.title, slug: project.slug });
  if (photo.featured || /(?:2055|2494|3355|2740|2256|2218)/.test(`${photo.slug} ${photo.filename ?? ""}`)) refs.push({ type: "HOMEPAGE", id: "home", title: "Homepage / featured selection", slug: "" });
  for (const field of ["projectId", "trailId"] as const) if (photo[field]) refs.push({ type: "REVERSE", id: String(photo[field]), title: `Legacy ${field} relationship`, slug: "" });
  return refs;
}

export async function sharedAssetReferences(filename: string, id: unknown): Promise<number> {
  return PhotoModel.countDocuments({ filename, _id: { $ne: String(id) } });
}
