import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getPublishedProjects } from "../../lib/data/queries";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import { Metadata } from "next";
import "./work-index.css";

export const metadata: Metadata = {
  title: "Selected Works — Trails of Light",
  description: "Curated photographic bodies of work, series, and exhibitions.",
};

export default async function WorkIndexPage() {
  const projects = await getPublishedProjects();

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="work-index">
        <div className="editorial-container">
          <div className="editorial-grid">
            <div className="work-header">
              <h1 className="editorial-title">SELECTED WORKS</h1>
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
                    alt={project.primary.alt || project.title}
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
    </>
  );
}
