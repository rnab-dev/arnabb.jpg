"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllProjects } from "../../lib/data/projects";
import Footer from "../../components/navigation/Footer";
import "./work-index.css";

export default function WorkIndexPage() {
  const projects = getAllProjects();

  useEffect(() => {
    // Cleanly establish theme for this route on mount
    document.body.style.setProperty("--nav-color", "#111111");
    document.body.style.backgroundColor = "var(--color-editorial-ivory)";
  }, []);

  return (
    <main className="work-index">
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <div className="work-header">
            <h1 className="editorial-title" style={{ fontSize: "clamp(48px, 6vw, 96px)" }}>SELECTED WORKS</h1>
            <p className="editorial-meta" style={{ marginTop: "var(--space-6)" }}>AN ONGOING ARCHIVE</p>
          </div>

          {projects.map((project, index) => (
            <Link href={`/work/${project.slug}`} key={project.id} className="work-list-item">
              <div className="work-list-meta">
                <span className="editorial-meta">0{index + 1}</span>
                <span className="editorial-meta">{project.year}</span>
                <span className="editorial-meta">{project.category}</span>
              </div>
              <h2 className="work-list-title">{project.title}</h2>
              <div className="work-list-image-wrap">
                <Image 
                  src={project.primary.src} 
                  alt={project.primary.alt}
                  fill
                  sizes="(max-width: 768px) 60vw, 20vw"
                  className="work-list-image"
                />
              </div>
            </Link>
          ))}

        </div>
      </div>
      <Footer />
    </main>
  );
}
