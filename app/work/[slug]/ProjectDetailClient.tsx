"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project, StoryBlock, Photo } from "../../../types";
import { photoDimensions, projectPhotographs, storyBlockPhotographs } from "../../../lib/photo-layout";
import PhotoGallery from "../../../components/gallery/PhotoGallery";
import Footer from "../../../components/navigation/Footer";
import "./project-page.css";

const ratioStyle = (photo: Photo): CSSProperties => {
  const { width, height } = photoDimensions(photo);
  return { aspectRatio: `${width} / ${height}` };
};

// ─── STORY BLOCK RENDERER ───
export const StoryBlockRenderer = ({ block }: { block: StoryBlock }) => {
  switch (block.type) {
    case "asymmetric-duo":
      return (
        <div className="story-block">
          <div className="story-asymmetric-dominant reveal-clip" style={ratioStyle(block.dominant)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.dominant.src} 
                alt={block.dominant.alt || "Dominant photo"}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
          <div className="story-asymmetric-supporting reveal-clip" style={ratioStyle(block.supporting)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.supporting.src} 
                alt={block.supporting.alt || "Supporting photo"}
                fill sizes="(max-width: 768px) 100vw, 33vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "asymmetric-reverse":
      return (
        <div className="story-block">
          <div className="story-asymmetric-reverse-supporting reveal-clip" style={ratioStyle(block.supporting)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.supporting.src} 
                alt={block.supporting.alt || "Supporting photo"}
                fill sizes="(max-width: 768px) 100vw, 33vw"
                className="project-page-image"
              />
            </div>
          </div>
          <div className="story-asymmetric-reverse-dominant reveal-clip" style={ratioStyle(block.dominant)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.dominant.src} 
                alt={block.dominant.alt || "Dominant photo"}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "full-width":
      return (
        <div className="story-block">
          <div className="story-full-width reveal-clip" style={ratioStyle(block.image)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt || "Full width photo"}
                fill sizes="(max-width: 768px) 100vw, 80vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "centered-portrait":
      return (
        <div className="story-block">
          <div className="story-centered-portrait reveal-clip" style={ratioStyle(block.image)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt || "Centered portrait"}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "image-text":
      return (
        <div className="story-block">
          <div className="story-image-text-img reveal-clip" style={ratioStyle(block.image)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt || "Editorial study"}
                fill sizes="(max-width: 768px) 100vw, 40vw"
                className="project-page-image"
              />
            </div>
          </div>
          <div className="story-image-text-content reveal-up">
            <p>{block.text}</p>
          </div>
        </div>
      );

    case "image-text-reverse":
      return (
        <div className="story-block">
          <div className="story-image-text-reverse-content reveal-up">
            <p>{block.text}</p>
          </div>
          <div className="story-image-text-reverse-img reveal-clip" style={ratioStyle(block.image)}>
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt || "Editorial study"}
                fill sizes="(max-width: 768px) 100vw, 40vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "supporting-sequence":
      return (
        <div className="story-block">
          {block.images[0] && (
            <div className="story-supporting-1 reveal-clip" style={ratioStyle(block.images[0])}>
              <div className="project-page-image-wrap">
                <Image 
                  src={block.images[0].src} 
                  alt={block.images[0].alt || "Supporting photo 1"}
                  fill sizes="(max-width: 768px) 100vw, 40vw"
                  className="project-page-image"
                />
              </div>
            </div>
          )}
          {block.images[1] && (
            <div className="story-supporting-2 reveal-clip" style={ratioStyle(block.images[1])}>
              <div className="project-page-image-wrap">
                <Image 
                  src={block.images[1].src} 
                  alt={block.images[1].alt || "Supporting photo 2"}
                  fill sizes="(max-width: 768px) 100vw, 40vw"
                  className="project-page-image"
                />
              </div>
            </div>
          )}
        </div>
      );
      
    default:
      return null;
  }
};

export default function ProjectDetailClient({ project, publishedPhotos, preview = false }: { project: Project; publishedPhotos: Photo[]; preview?: boolean }) {
  const photographs = projectPhotographs(project, publishedPhotos, preview);

  return (
    <>
      <main className="project-page">
        <div className="editorial-container">
          <div className="editorial-grid">
            
            <header className="project-page-header">
              <div className="editorial-meta">SELECTED WORKS / SERIES</div>
              <h1 className="project-page-title reveal-up">{project.title}</h1>
              <div className="project-page-meta-row reveal-up">
                <span className="editorial-meta">{project.year}</span>
                <span className="editorial-meta">{project.category}</span>
                <span className="editorial-meta">{project.location}</span>
              </div>
            </header>

            <div className="project-page-primary" style={ratioStyle(project.primary)}>
              <div className="project-page-image-wrap">
                <Image 
                  src={project.primary.src} 
                  alt={project.primary.alt || project.title}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 768px) 100vw, 66vw"
                  className="project-page-image"
                />
              </div>
            </div>

            <div className="story-block">
              <div className="story-intro-description reveal-up">
                <p className="editorial-body">{project.description}</p>
              </div>
            </div>

            {project.storyBlocks?.map((block, index) => (
              <StoryBlockRenderer key={`${index}-${block.type}-${storyBlockPhotographs(block).map(photo => photo.slug).join("-")}`} block={block} />
            ))}

            {photographs.length > 0 && <section className="project-gallery" aria-labelledby="project-gallery-title"><div className="publication-kicker"><span>Photographic index</span><span>{String(photographs.length).padStart(2, "0")} frames</span></div><h2 id="project-gallery-title">The <em>photographs.</em></h2><PhotoGallery photos={photographs} returnHref={`/work/${project.slug}`} label={`${project.title} photographs`} compact /></section>}

            <footer className="project-page-footer reveal-up">
              <Link href="/work" className="project-page-back">
                ← ALL SELECTED WORKS
              </Link>
            </footer>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

