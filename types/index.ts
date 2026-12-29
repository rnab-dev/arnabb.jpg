// types/index.ts

export type PhotoCategory =
  | "PEOPLE"
  | "PLACES"
  | "DETAILS"
  | "NATURE"
  | "STREET"
  | "ARCHITECTURE"
  | "LIGHT";

// The canonical photo model
export interface Photo {
  databaseId?: string;
  id: string;
  slug: string;
  filename: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  orientation: "portrait-tall" | "portrait" | "landscape" | string;
  title: string;
  description: string | null;
  shortCaption: string | null;
  
  category: PhotoCategory[];
  tags: string[];

  location: string | null;
  country: string | null;
  year: string;

  featured: boolean;
  published: boolean;

  photographerNote: string | null;

  projectId: number | string | null;
  trailId: string | null;

  sortOrder: number;
}

// Backwards compatibility for existing UI components
export type ProjectImage = Photo;

export type StoryBlock = 
  | { type: "asymmetric-duo"; dominant: ProjectImage; supporting: ProjectImage }
  | { type: "asymmetric-reverse"; dominant: ProjectImage; supporting: ProjectImage }
  | { type: "full-width"; image: ProjectImage }
  | { type: "centered-portrait"; image: ProjectImage }
  | { type: "image-text"; image: ProjectImage; text: string }
  | { type: "image-text-reverse"; image: ProjectImage; text: string }
  | { type: "supporting-sequence"; images: ProjectImage[] };

export type Theme = "ivory" | "gray" | "black" | "yellow";

export interface Project {
  id: number;
  slug: string;
  label: string;
  title: string;
  year: string;
  category: string;
  location: string;
  description: string;
  tags: string[];
  /** editorial background theme for this project entry */
  theme: Theme;
  primary: ProjectImage;
  secondaries: [ProjectImage, ProjectImage];
  storyBlocks?: StoryBlock[];
}

export interface Trail {
  coverImage?: string | null;
  journeyStart?: string | null;
  journeyEnd?: string | null;
  chapters?: import("../lib/editorial/content").Chapter[];
  id: string;
  slug: string;
  name: string;
  location: string | null;
  country: string | null;
  date: string | null;
  shortDescription: string | null;
  diary: string | null;
  howToGetThere: string | null;
  gettingAround: string | null;
  photographyNotes: string | null;
  favouriteSpots: string[] | null;
  days: number | null;
  photoIds: string[];
  published: boolean;
}

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  date: string | null;
  coverImage: string | null;
  relatedTrailId: string | null;
  relatedPhotoIds: string[];
  tags: string[];
  published: boolean;
}
