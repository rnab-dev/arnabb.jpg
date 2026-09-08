"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getProjectBySlug, THEME_BG, StoryBlock } from "../../../lib/data/projects";
import "./project-page.css";

interface Props {
  params: {
    slug: string;
  };
}

// ─── STORY BLOCK RENDERER ───
const StoryBlockRenderer = ({ block, index }: { block: StoryBlock; index: number }) => {
  switch (block.type) {
    case "asymmetric-duo":
      return (
        <div className="story-block" key={index}>
          <div className="story-asymmetric-dominant reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.dominant.src} 
                alt={block.dominant.alt}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
          <div className="story-asymmetric-supporting reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.supporting.src} 
                alt={block.supporting.alt}
                fill sizes="(max-width: 768px) 100vw, 33vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "asymmetric-reverse":
      return (
        <div className="story-block" key={index}>
          <div className="story-asymmetric-reverse-supporting reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.supporting.src} 
                alt={block.supporting.alt}
                fill sizes="(max-width: 768px) 100vw, 33vw"
                className="project-page-image"
              />
            </div>
          </div>
          <div className="story-asymmetric-reverse-dominant reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.dominant.src} 
                alt={block.dominant.alt}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "full-width":
      return (
        <div className="story-block" key={index}>
          <div className="story-full-width reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt}
                fill sizes="(max-width: 768px) 100vw, 80vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "centered-portrait":
      return (
        <div className="story-block" key={index}>
          <div className="story-centered-portrait reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "image-text":
      return (
        <div className="story-block" key={index}>
          <div className="story-image-text-img reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt}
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
        <div className="story-block" key={index}>
          <div className="story-image-text-reverse-content reveal-up">
            <p>{block.text}</p>
          </div>
          <div className="story-image-text-reverse-img reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={block.image.src} 
                alt={block.image.alt}
                fill sizes="(max-width: 768px) 100vw, 40vw"
                className="project-page-image"
              />
            </div>
          </div>
        </div>
      );

    case "supporting-sequence":
      return (
        <div className="story-block" key={index}>
          {block.images[0] && (
            <div className="story-supporting-1 reveal-clip">
              <div className="project-page-image-wrap">
                <Image 
                  src={block.images[0].src} 
                  alt={block.images[0].alt}
                  fill sizes="(max-width: 768px) 100vw, 40vw"
                  className="project-page-image"
                />
              </div>
            </div>
          )}
          {block.images[1] && (
            <div className="story-supporting-2 reveal-clip">
              <div className="project-page-image-wrap">
                <Image 
                  src={block.images[1].src} 
                  alt={block.images[1].alt}
                  fill sizes="(max-width: 768px) 100vw, 50vw"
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

export default function ProjectPage({ params }: Props) {
  const project = getProjectBySlug(params.slug);
  const mainRef = useRef<HTMLElement>(null);

  if (!project) {
    notFound();
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.body.style.backgroundColor = THEME_BG[project.theme];
      const textColor = project.theme === "black" ? "#f3f1eb" : "#111111";
      document.body.style.setProperty("--nav-color", textColor);
      document.documentElement.style.backgroundColor = THEME_BG[project.theme];
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // 1. Establish Theme cleanly on mount
    const bgColor = THEME_BG[project.theme];
    const textColor = project.theme === "black" ? "#f3f1eb" : "#111111";
    
    document.body.style.backgroundColor = bgColor;
    document.body.style.setProperty("--nav-color", textColor);
    document.documentElement.style.backgroundColor = bgColor;

    // 2. Setup Animations
    const ctx = gsap.context(() => {
      // Header Text Reveal
      gsap.to(".reveal-up", {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.1
      });

      // Images Clip + Scale Reveal
      const images = document.querySelectorAll(".reveal-clip");
      images.forEach((imgWrap) => {
        const img = imgWrap.querySelector("img");
        
        let duration = 1.4;
        let delay = 0;
        
        if (imgWrap.classList.contains("project-page-primary")) {
          duration = 1.8;
        } else if (imgWrap.classList.contains("story-full-width")) {
          duration = 1.6;
        } else if (imgWrap.classList.contains("story-asymmetric-supporting") || imgWrap.classList.contains("story-asymmetric-reverse-supporting")) {
          duration = 1.3;
          delay = 0.15;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: imgWrap,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        });

        tl.fromTo(imgWrap, 
          { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration, delay, ease: "power3.inOut" }
        );
        
        if (img) {
          tl.fromTo(img,
            { scale: 1.05 },
            { scale: 1, duration, ease: "power3.inOut" },
            "<"
          );
        }
      });
    }, mainRef);

    return () => {
      ctx.revert();
      document.body.style.backgroundColor = "";
      document.documentElement.style.backgroundColor = "";
    };
  }, [project.theme]);

  return (
    <main className="project-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <header className="project-page-header">
            <div className="editorial-meta reveal-up">{project.label}</div>
            <h1 className="project-page-title reveal-up">{project.title}</h1>
            <div className="project-page-meta-row reveal-up">
              <span className="editorial-meta">{project.year}</span>
              <span className="editorial-meta">{project.category}</span>
              <span className="editorial-meta">{project.location}</span>
            </div>
          </header>

          <div className="project-page-primary reveal-clip">
            <div className="project-page-image-wrap">
              <Image 
                src={project.primary.src} 
                alt={project.primary.alt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 66vw"
                className="project-page-image"
              />
            </div>
          </div>

          <div className="story-block">
            <div className="story-image-text-content reveal-up" style={{ gridColumn: "4 / span 6", padding: 0, textAlign: "center" }}>
              <p className="editorial-body">{project.description}</p>
            </div>
          </div>

          {project.storyBlocks?.map((block, i) => (
            <StoryBlockRenderer key={i} block={block} index={i} />
          ))}

          {/* Fallback for projects without storyBlocks (like light-studies for now) */}
          {!project.storyBlocks && project.secondaries[0] && (
            <div className="story-block">
              <div className="story-supporting-1 reveal-clip">
                <div className="project-page-image-wrap">
                  <Image 
                    src={project.secondaries[0].src} 
                    alt={project.secondaries[0].alt}
                    fill sizes="(max-width: 768px) 100vw, 40vw"
                    className="project-page-image"
                  />
                </div>
              </div>
            </div>
          )}

          <footer className="project-page-footer reveal-up">
            <Link href="/work" className="project-page-back">
              ← BACK TO WORK
            </Link>
          </footer>

        </div>
      </div>
    </main>
  );
}
