"use client";

import { useEffect, useMemo, useState } from "react";
import type { Photo } from "../../types";
import PhotoGallery from "../../components/gallery/PhotoGallery";
import Footer from "../../components/navigation/Footer";
import { photoRatio } from "../../lib/photo-layout";
import "./archive.css";

interface Props {
  initialPhotos: Photo[];
  initialSearch: string;
  initialCategory: string;
  initialFormat: string;
}

function formatFor(photo: Photo) {
  const ratio = photoRatio(photo);
  if (ratio >= 2.2) return "Panoramic";
  if (ratio > 1.18) return "Landscape";
  if (ratio < 0.84) return "Portrait";
  return "Square";
}

const normalizeCategory = (value: string) => value.trim().toLocaleLowerCase("en");

export default function ArchiveClient({ initialPhotos, initialSearch, initialCategory, initialFormat }: Props) {
  const photos = useMemo(() => initialPhotos.filter(photo => photo.published), [initialPhotos]);
  const categories = useMemo<string[]>(() => [...new Set(photos.flatMap(photo => (photo.category ?? []).map(normalizeCategory).filter(Boolean)))].sort(), [photos]);
  const formats = useMemo<string[]>(() => [...new Set(photos.map(formatFor))].sort(), [photos]);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(normalizeCategory(initialCategory));
  const [format, setFormat] = useState(initialFormat);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (category && categories.includes(category)) params.set("category", category);
    if (format && formats.includes(format)) params.set("format", format);
    return params.toString();
  }, [search, category, format, categories, formats]);

  useEffect(() => {
    const url = `/archive${query ? `?${query}` : ""}`;
    if (`${location.pathname}${location.search}` !== url) history.replaceState(history.state, "", url);
  }, [query]);

  const filtered = useMemo(() => {
    const phrase = search.trim().toLocaleLowerCase();
    return photos.filter(photo => {
      if (category && categories.includes(category) && !(photo.category ?? []).some(value => normalizeCategory(value) === category)) return false;
      if (format && formats.includes(format) && formatFor(photo) !== format) return false;
      if (!phrase) return true;
      return [photo.title, photo.shortCaption, photo.location, photo.country, ...(photo.tags ?? [])]
        .some(value => value?.toLocaleLowerCase().includes(phrase));
    });
  }, [photos, search, category, format, categories, formats]);

  const hasFilters = Boolean(search || category || format);
  const returnHref = `/archive${query ? `?${query}` : ""}`;

  return <>
    <main className="archive-page">
      <div className="publication-container">
        <header className="archive-header">
          <div className="publication-kicker"><span>02 / The complete library</span><span>Published photographs</span></div>
          <div className="archive-header__main"><h1>Archive<span aria-hidden="true">.</span></h1><p>Every published frame, gathered in one place. Search by subject, place or detail.</p></div>
        </header>

        <section className="archive-controls" aria-label="Find photographs">
          <label className="archive-search"><span>Search the archive</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Title, tag or place" /></label>
          {formats.length > 1 && <label className="archive-format"><span>Format</span><select value={format} onChange={event => setFormat(event.target.value)}><option value="">All formats</option>{formats.map(value => <option key={value} value={value}>{value}</option>)}</select></label>}
          {categories.length > 0 && <fieldset className="archive-categories"><legend>Subjects</legend><button type="button" className={!category ? "is-active" : ""} aria-pressed={!category} onClick={() => setCategory("")}>All subjects</button>{categories.map(value => <button key={value} type="button" className={category === value ? "is-active" : ""} aria-pressed={category === value} onClick={() => setCategory(value)}>{value.toLowerCase()}</button>)}</fieldset>}
        </section>

        <div className="archive-results"><span aria-live="polite">{filtered.length} {filtered.length === 1 ? "photograph" : "photographs"}</span>{hasFilters && <button type="button" onClick={() => { setSearch(""); setCategory(""); setFormat(""); }}>Clear filters ↗</button>}</div>
        {filtered.length > 0 ? <PhotoGallery photos={filtered} returnHref={returnHref} label="Archive photographs" priorityFirst /> : <div className="archive-empty"><p>No photographs match this view.</p><span>Try another word or clear the filters to see the full archive.</span><button type="button" onClick={() => { setSearch(""); setCategory(""); setFormat(""); }}>Show all photographs ↗</button></div>}
      </div>
    </main>
    <Footer />
  </>;
}
