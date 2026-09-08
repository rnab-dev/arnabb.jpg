// lib/data/projects.ts

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** portrait-tall | portrait | landscape */
  orientation: string;
  title: string;
  location: string;
  year: string;
}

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
  storyBlocks?: StoryBlock[]; // Optional for now so we don't break others
}

export const THEME_BG: Record<Theme, string> = {
  black: "var(--color-editorial-black)",   // #111111
  ivory: "var(--color-editorial-ivory)",   // #F1EFE8
  gray: "var(--color-editorial-gray)",     // #D5D2CB
  yellow: "var(--color-editorial-yellow)", // #D2AF42
};

// Reusing actual images for the story sequence
const img2055: ProjectImage = { src: "/images/portfolio/IMG_2055.jpg", width: 6048, height: 8064, alt: "Structure — India, 2026", orientation: "portrait-tall", title: "STRUCTURE", location: "INDIA", year: "2026" };
const img2154: ProjectImage = { src: "/images/portfolio/IMG_2154.jpg", width: 6048, height: 8064, alt: "Night Glow — India, 2026", orientation: "portrait-tall", title: "NIGHT GLOW", location: "INDIA", year: "2026" };
const img2216: ProjectImage = { src: "/images/portfolio/IMG_2216.jpg", width: 4118, height: 5491, alt: "Alleyway — India, 2026", orientation: "portrait-tall", title: "ALLEYWAY", location: "INDIA", year: "2026" };
const img2218: ProjectImage = { src: "/images/portfolio/IMG_2218.jpg", width: 5712, height: 4284, alt: "Street Light — India, 2026", orientation: "landscape", title: "STREET LIGHT", location: "INDIA", year: "2026" };
const img2223: ProjectImage = { src: "/images/portfolio/IMG_2223.jpg", width: 4284, height: 5712, alt: "Minaret — India, 2026", orientation: "portrait-tall", title: "MINARET", location: "INDIA", year: "2026" };
const img2225: ProjectImage = { src: "/images/portfolio/IMG_2225.jpg", width: 5712, height: 4284, alt: "Carving — India, 2026", orientation: "landscape", title: "CARVING", location: "INDIA", year: "2026" };
const img2226: ProjectImage = { src: "/images/portfolio/IMG_2226.jpg", width: 4284, height: 5712, alt: "Tower — India, 2026", orientation: "portrait-tall", title: "TOWER", location: "INDIA", year: "2026" };
const img2227: ProjectImage = { src: "/images/portfolio/IMG_2227.jpg", width: 3989, height: 5319, alt: "Untitled — India, 2026", orientation: "portrait-tall", title: "UNTITLED", location: "INDIA", year: "2026" };
const img2256: ProjectImage = { src: "/images/portfolio/IMG_2256.jpg", width: 4284, height: 5593, alt: "Doorway — India, 2026", orientation: "portrait-tall", title: "DOORWAY", location: "INDIA", year: "2026" };
const img2262: ProjectImage = { src: "/images/portfolio/IMG_2262.jpg", width: 3844, height: 5126, alt: "Dome — India, 2026", orientation: "portrait-tall", title: "DOME", location: "INDIA", year: "2026" };
const img2270: ProjectImage = { src: "/images/portfolio/IMG_2270.jpg", width: 2856, height: 2856, alt: "Glow — India, 2026", orientation: "portrait", title: "GLOW", location: "INDIA", year: "2026" };
const img2321: ProjectImage = { src: "/images/portfolio/IMG_2321.jpg", width: 5712, height: 4284, alt: "Symmetry — India, 2026", orientation: "landscape", title: "SYMMETRY", location: "INDIA", year: "2026" };
const img2441: ProjectImage = { src: "/images/portfolio/IMG_2441.jpg", width: 2855, height: 3243, alt: "Passage — India, 2026", orientation: "portrait", title: "PASSAGE", location: "INDIA", year: "2026" };
const img2494: ProjectImage = { src: "/images/portfolio/IMG_2494.JPG", width: 2923, height: 3711, alt: "Silhouette — India, 2026", orientation: "portrait-tall", title: "SILHOUETTE", location: "INDIA", year: "2026" };
const img2590: ProjectImage = { src: "/images/portfolio/IMG_2590.jpg", width: 2891, height: 3855, alt: "Night Temple — India, 2026", orientation: "portrait-tall", title: "NIGHT TEMPLE", location: "INDIA", year: "2026" };
const img2740: ProjectImage = { src: "/images/portfolio/IMG_2740.JPG", width: 5712, height: 4284, alt: "Expanse — India, 2026", orientation: "landscape", title: "EXPANSE", location: "INDIA", year: "2026" };
const img3355: ProjectImage = { src: "/images/portfolio/IMG_3355.jpg", width: 2884, height: 3846, alt: "Threshold — India, 2024", orientation: "portrait-tall", title: "THRESHOLD", location: "INDIA", year: "2024" };
const img3361: ProjectImage = { src: "/images/portfolio/IMG_3361.jpg", width: 2714, height: 3857, alt: "Still — India, 2024", orientation: "portrait-tall", title: "STILL", location: "INDIA", year: "2024" };

export const projects: Project[] = [
  {
    id: 1,
    slug: "observations",
    label: "FEATURED WORK 01",
    title: "OBSERVATIONS",
    year: "2026",
    category: "PLACE",
    location: "INDIA",
    description:
      "A visual archive of everyday moments, places, and transient details observed through photography. Quiet, unhurried, and present.",
    tags: ["DOCUMENTARY", "PLACE", "DETAIL"],
    theme: "ivory",
    primary: img2227,
    secondaries: [img2216, img3361],
    storyBlocks: [
      {
        type: "asymmetric-duo",
        dominant: img2216,
        supporting: img3361
      },
      {
        type: "full-width",
        image: img2218
      },
      {
        type: "image-text",
        image: img3355,
        text: "The search for quietness in the ordinary. Form, light, and geometry reveal themselves slowly to those who wait."
      },
      {
        type: "supporting-sequence",
        images: [img2227, img2441]
      }
    ]
  },
  {
    id: 2,
    slug: "light-studies",
    label: "FEATURED WORK 02",
    title: "LIGHT STUDIES",
    year: "2025",
    category: "NATURE",
    location: "INDIA",
    description:
      "Photographs made in search of light — how it falls on surfaces, how it shapes the world around us. Landscape as meditation.",
    tags: ["LANDSCAPE", "NATURE", "LIGHT"],
    theme: "gray",
    primary: img2740,
    secondaries: [img2494, img2154],
    storyBlocks: [
      {
        type: "centered-portrait",
        image: img2494
      },
      {
        type: "image-text-reverse",
        image: img2154,
        text: "Light creates spaces where none existed. A fleeting moment captured before the sun shifts, altering the mood entirely."
      },
      {
        type: "full-width",
        image: img2740
      },
      {
        type: "supporting-sequence",
        images: [img2270, img2590]
      }
    ]
  },
  {
    id: 3,
    slug: "architectural-details",
    label: "FEATURED WORK 03",
    title: "ARCHITECTURAL DETAILS",
    year: "2026",
    category: "DETAILS",
    location: "INDIA",
    description:
      "A closer look at the built environment. Textures, geometry, and the quiet beauty of ordinary materials shaped by human hands.",
    tags: ["ARCHITECTURE", "GEOMETRY", "TEXTURE"],
    theme: "yellow",
    primary: img2055,
    secondaries: [img2223, img2262],
    storyBlocks: [
      {
        type: "asymmetric-reverse",
        dominant: img2223,
        supporting: img2262
      },
      {
        type: "full-width",
        image: img2321
      },
      {
        type: "image-text",
        image: img2256,
        text: "The texture of the wall, the stark geometry of the doorway. The built environment is a canvas of light and shadow."
      },
      {
        type: "supporting-sequence",
        images: [img2225, img2226]
      }
    ]
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAllProjects(): Project[] {
  return projects;
}
