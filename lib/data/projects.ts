// lib/data/projects.ts

import { Project, Theme } from "../../types";
import { photos } from "./photos";

export type { Project, StoryBlock, ProjectImage, Theme } from "../../types";

export const THEME_BG: Record<string, string> = {
  black: "var(--color-editorial-black)",   // #111111
  ivory: "var(--color-editorial-ivory)",   // #F1EFE8
  gray: "var(--color-editorial-gray)",     // #D5D2CB
  yellow: "var(--color-editorial-yellow)", // #D2AF42
  ochre: "var(--color-editorial-yellow)",  // #D2AF42
};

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
    primary: photos.img2227,
    secondaries: [photos.img2216, photos.img3361],
    storyBlocks: [
      {
        type: "asymmetric-duo",
        dominant: photos.img2216,
        supporting: photos.img3361
      },
      {
        type: "full-width",
        image: photos.img2218
      },
      {
        type: "image-text",
        image: photos.img3355,
        text: "The search for quietness in the ordinary. Form, light, and geometry reveal themselves slowly to those who wait."
      },
      {
        type: "supporting-sequence",
        images: [photos.img2227, photos.img2441]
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
    primary: photos.img2740,
    secondaries: [photos.img2494, photos.img2154],
    storyBlocks: [
      {
        type: "centered-portrait",
        image: photos.img2494
      },
      {
        type: "image-text-reverse",
        image: photos.img2154,
        text: "Light creates spaces where none existed. A fleeting moment captured before the sun shifts, altering the mood entirely."
      },
      {
        type: "full-width",
        image: photos.img2740
      },
      {
        type: "supporting-sequence",
        images: [photos.img2270, photos.img2590]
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
    primary: photos.img2055,
    secondaries: [photos.img2223, photos.img2262],
    storyBlocks: [
      {
        type: "asymmetric-reverse",
        dominant: photos.img2223,
        supporting: photos.img2262
      },
      {
        type: "full-width",
        image: photos.img2321
      },
      {
        type: "image-text",
        image: photos.img2256,
        text: "The texture of the wall, the stark geometry of the doorway. The built environment is a canvas of light and shadow."
      },
      {
        type: "supporting-sequence",
        images: [photos.img2225, photos.img2226]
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
