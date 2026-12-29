import type { Model } from "mongoose";
import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "../../../lib/auth/session";
import { connectToDatabase } from "../../../lib/db/mongoose";
import Photo from "../../../lib/db/models/Photo";
import Project from "../../../lib/db/models/Project";
import Trail from "../../../lib/db/models/Trail";
import Journal from "../../../lib/db/models/JournalEntry";

type OverviewRecord = { title?: string; name?: string; status: string; updatedAt: Date };
const collections: { label: string; path: string; model: Model<OverviewRecord> }[] = [
  { label: "Photographs", path: "photos", model: Photo as unknown as Model<OverviewRecord> },
  { label: "Series", path: "projects", model: Project as unknown as Model<OverviewRecord> },
  { label: "Trails", path: "trails", model: Trail as unknown as Model<OverviewRecord> },
  { label: "Journal", path: "journal", model: Journal as unknown as Model<OverviewRecord> },
];

async function loadOverview() {
  await connectToDatabase();
  const counts = await Promise.all(collections.map(async ({ model, ...collection }) => {
    const [total, published, draft, archived] = await Promise.all([
      model.countDocuments({}), model.countDocuments({ status: "PUBLISHED" }),
      model.countDocuments({ status: "DRAFT" }), model.countDocuments({ status: "ARCHIVED" }),
    ]);
    return { ...collection, total, published, draft, archived };
  }));
  const photos = await Photo.find({ createdAt: { $exists: true } }).sort({ createdAt: -1, _id: -1 }).limit(6).select("title src width height createdAt status").lean();
  const drafts = (await Promise.all(collections.map(async ({ model, path, label }) => {
    const items = await model.find({ status: "DRAFT" }).sort({ updatedAt: -1 }).limit(4).select("title name updatedAt").lean();
    return items.map(item => ({ id: String(item._id), title: ("title" in item ? item.title : item.name) as string, label, path, date: item.updatedAt }));
  }))).flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);
  return { counts, photos, drafts };
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  let data: Awaited<ReturnType<typeof loadOverview>> | null = null;
  try { data = await loadOverview(); } catch { /* Availability is presented without raw connection details. */ }
  return <div className="studio-dashboard">
    <header className="studio-masthead"><div><p className="studio-masthead-eyebrow">Your publication</p><h1 className="studio-masthead-title">A place to gather<br />what catches the eye.</h1><p className="studio-masthead-subtitle">Photographs, journeys and stories. Ready for your next edit.</p></div><Link className="studio-button primary" href="/admin/photos/new">Add photograph ↗</Link></header>
    {!data ? <section className="studio-notice" role="status"><h2>Content is temporarily unavailable.</h2><p>The Studio cannot reach its library. Counts and recent content will return when the connection is restored.</p><Link href="/admin">Refresh overview ↗</Link></section> : <>
      <section className="studio-stats-section" aria-labelledby="counts-title"><div className="studio-section-header"><h2 id="counts-title" className="studio-section-title">In the library</h2><span className="studio-section-meta">Database records</span></div><div className="studio-stats-grid">{data.counts.map(count => <Link key={count.path} href={`/admin/${count.path}`} className="studio-stat-card"><span className="studio-stat-label">{count.label} ↗</span><strong className="studio-stat-number">{count.total}</strong><div className="studio-count-states"><span>{count.published} published</span><span>{count.draft} draft</span><span>{count.archived} archived</span></div></Link>)}</div></section>
      <section className="studio-uploads" aria-labelledby="uploads-title"><div className="studio-section-header"><h2 id="uploads-title" className="studio-section-title">Recently uploaded</h2><Link href="/admin/photos">Open media library ↗</Link></div>{data.photos.length ? <div className="studio-photo-grid">{data.photos.map(photo => <Link key={String(photo._id)} href={`/admin/photos/${photo._id}`}><div className="studio-photo-preview"><Image src={photo.src} alt={photo.title || "Photograph"} fill sizes="(max-width: 600px) 43vw, (max-width: 1100px) 25vw, 16vw" style={{ objectFit: "contain" }} /></div><div className="studio-photo-caption"><span>{photo.title}</span><span className="studio-status">{photo.status.toLowerCase()} · {new Date(photo.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></div></Link>)}</div> : <p className="studio-notice">No uploaded photographs yet. <Link href="/admin/photos/new">Add your first photograph ↗</Link></p>}</section>
      <section aria-labelledby="drafts-title"><div className="studio-section-header"><h2 id="drafts-title" className="studio-section-title">On the editing table</h2><span className="studio-section-meta">Recent drafts</span></div>{data.drafts.length ? <div className="studio-drafts">{data.drafts.map(item => <Link key={`${item.path}-${item.id}`} href={`/admin/${item.path}/${item.id}`}><span className="studio-draft-type">{item.label}</span><span>{item.title || "Untitled draft"}</span><span>Edit ↗</span></Link>)}</div> : <p className="studio-notice">No drafts awaiting an edit.</p>}</section>
    </>}
    <section className="studio-shortcuts" aria-label="Start new content"><span>Begin something</span>{collections.slice(1).map(item => <Link key={item.path} className="studio-button" href={`/admin/${item.path}/new`}>New {item.label.toLowerCase()} ↗</Link>)}</section>
  </div>;
}
