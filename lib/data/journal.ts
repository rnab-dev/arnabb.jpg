import { JournalEntry } from "../../types";

export const journalEntries: JournalEntry[] = [
  // Draft journal entries — data structure only, not publicly exposed or populated
  {
    id: "journal-first-photograph",
    slug: "first-photograph",
    title: "The first photograph I ever remember taking",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["PERSONAL", "MEMORY"],
    published: false
  },
  {
    id: "journal-ordinary-things",
    slug: "photographing-ordinary-things",
    title: "Why I photograph ordinary things",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["PHILOSOPHY", "DOCUMENTARY"],
    published: false
  },
  {
    id: "journal-walking-without-looking",
    slug: "walking-without-looking",
    title: "Walking without looking for a photograph",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["STREET", "OBSERVATION"],
    published: false
  },
  {
    id: "journal-almost-didnt-take",
    slug: "photographs-almost-didnt-take",
    title: "The photographs I almost didn't take",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["BEHIND THE SCENES"],
    published: false
  },
  {
    id: "journal-varanasi-lessons",
    slug: "learning-from-varanasi",
    title: "What I learned from photographing Varanasi",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: "trail-varanasi",
    relatedPhotoIds: [],
    tags: ["TRAVEL", "PLACE", "VARANASI"],
    published: false
  },
  {
    id: "journal-blurry-kaziranga",
    slug: "blurry-kaziranga",
    title: "A blurry photograph from Kaziranga",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: "trail-assam",
    relatedPhotoIds: [],
    tags: ["MEMORY", "NATURE"],
    published: false
  }
];

export function getJournalEntryBySlug(slug: string): JournalEntry | undefined {
  return journalEntries.find(j => j.slug === slug);
}
