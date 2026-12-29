import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedPhotosWithStatus, getPublishedProjectsWithStatus } from "../../lib/data/queries";
import EditorialUnavailable from "../../components/editorial/EditorialUnavailable";
import { publicProject } from "../../lib/public-project";
import { photoDimensions } from "../../lib/photo-layout";
import Footer from "../../components/navigation/Footer";
import "./work-index.css";

export const metadata: Metadata = {
  title: "Selected Works — Trails of Light",
  description: "Curated photographic series and exhibitions.",
};

export default async function WorkIndexPage() {
  const [projectResult, photoResult] = await Promise.all([getPublishedProjectsWithStatus(), getPublishedPhotosWithStatus()]);
  if (!projectResult.available || !photoResult.available) return <EditorialUnavailable label="Selected Works" backHref="/" />;
  const allProjects = projectResult.items;
  const photos = photoResult.items;
  const projects = allProjects.flatMap(project => { const result = publicProject(project, photos); return result ? [result] : []; });

  return <>
    <main className="work-index">
      <div className="publication-container">
        <header className="work-index__header">
          <div className="publication-kicker"><span>01 / Curated series</span><span>Trails of Light</span></div>
          <h1>Selected <em>Works.</em></h1>
          <div className="work-index__intro"><span>{String(projects.length).padStart(2, "0")} photographic series</span><p>Distinct bodies of work, shaped by place, light and the act of looking. Explore a series, or visit the <Link href="/archive">complete archive ↗</Link></p></div>
        </header>
        <div className="work-index__series">
          {projects.map((project, index) => {
            const { width, height } = photoDimensions(project.primary);
            return <article className="work-series" key={project.slug}>
              <Link href={`/work/${project.slug}`} className="work-series__image" style={{ aspectRatio: `${width} / ${height}` }} aria-label={`View ${project.title} series`}>
                <Image src={project.primary.src} alt={project.primary.alt || project.title} fill loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} sizes="(max-width: 600px) 90vw, (max-width: 1024px) 70vw, 60vw" />
              </Link>
              <div className="work-series__text"><div className="work-series__meta"><span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span><span>{project.category}</span></div><h2><Link href={`/work/${project.slug}`}>{project.title}</Link></h2><p>{project.description}</p><Link className="publication-link" href={`/work/${project.slug}`}>Enter the series ↗</Link></div>
            </article>;
          })}
        </div>
        {projects.length === 0 && <div className="work-index__empty"><p>No series are available yet.</p><Link className="publication-link" href="/archive">Browse the photograph archive ↗</Link></div>}
      </div>
    </main>
    <Footer />
  </>;
}
