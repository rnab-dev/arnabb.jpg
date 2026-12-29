import Link from "next/link";
import type { Photo, Trail } from "../../../types";
import EditorialPhoto from "../../../components/editorial/EditorialPhoto";
import RouteTheme from "../../../components/theme/RouteTheme";
import Footer from "../../../components/navigation/Footer";
import "../../../components/editorial/editorial-photo.css";
import "./trail-page.css";

export default function TrailClient({
  trail,
  photos,
  coverPhoto,
  relatedTrails,
}: {
  trail: Trail;
  photos: Photo[];
  coverPhoto: Photo | null;
  relatedTrails: Trail[];
}) {
  const chapters = trail.chapters ?? [];
  const chapterKeys = new Set(chapters.flatMap(chapter => chapter.photos.map(photo => photo.photoId)));
  const sequence = photos.filter(photo => photo.id !== coverPhoto?.id && !chapterKeys.has(photo.databaseId ?? photo.id));
  const journeyDate = [trail.journeyStart, trail.journeyEnd].filter(Boolean).join(" – ") || trail.date;
  const fieldNotes = [
    ["Getting there", trail.howToGetThere],
    ["Moving around", trail.gettingAround],
    ["Photographic notes", trail.photographyNotes],
  ].filter((item): item is [string, string] => Boolean(item[1]));
  return (
    <>
      <RouteTheme theme="paper" />
      <main className="trail-detail publication-paper">
        <div className="publication-container">
          <nav className="publication-kicker" aria-label="Trail navigation">
            <Link href="/trails">← All trails</Link>
            <span>{[trail.location, trail.country].filter(Boolean).join(", ") || "Field journey"}</span>
          </nav>
          <header className="trail-detail__head">
            <div className="trail-detail__title">
              <span className="publication-label">
                A photographic journey{journeyDate ? ` / ${journeyDate}` : ""}
              </span>
              <h1>{trail.name}</h1>
            </div>
            {trail.shortDescription && <p>{trail.shortDescription}</p>}
          </header>
          {coverPhoto && (
            <div className="trail-detail__opening">
              <EditorialPhoto
                photo={coverPhoto}
                href={`/photo/${coverPhoto.slug}?from=${encodeURIComponent(`/trails/${trail.slug}`)}`}
                priority
                sizes="90vw"
              />
              <span className="publication-label">Opening photograph / 01</span>
            </div>
          )}
          <div className="trail-detail__body">
            <div className="trail-detail__label publication-label">In the field</div>
            <div className="trail-detail__prose">
              {trail.diary ? (
                trail.diary
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph, i) => <p key={i}>{paragraph}</p>)
              ) : (
                <p>{trail.shortDescription || "A journey in photographs."}</p>
              )}
            </div>
          </div>
          {chapters.map(chapter => <section key={chapter.id} className="trail-detail__sequence" aria-label={chapter.title || "Journey chapter"}>
            <div className="publication-kicker"><span>{[chapter.day ? `Day ${chapter.day}` : "", chapter.date].filter(Boolean).join(" / ") || "Along the journey"}</span><span>{chapter.title}</span></div>
            {chapter.body && <div className="trail-detail__body"><div className="trail-detail__label publication-label">{chapter.title}</div><div className="trail-detail__prose">{chapter.body.split(/\n\s*\n/).filter(Boolean).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div></div>}
            {chapter.photos.map((placement,index) => { const photo=photos.find(photo => (photo.databaseId ?? photo.id) === placement.photoId); return photo ? <div className={`trail-detail__frame trail-detail__frame--${index % 3}`} key={`${placement.photoId}-${index}`}><EditorialPhoto photo={photo} caption={placement.caption} alt={placement.alt} href={`/photo/${photo.slug}?from=${encodeURIComponent(`/trails/${trail.slug}`)}`} sizes="(max-width: 768px) 90vw, 72vw" /></div> : null; })}
          </section>)}
          {sequence.length > 0 && (
            <section className="trail-detail__sequence" aria-label="Photographic sequence">
              <div className="publication-kicker">
                <span>Along the trail</span>
                <span>{String(photos.length).padStart(2, "0")} photographs</span>
              </div>
              {sequence.map((photo, i) => (
                <div className={`trail-detail__frame trail-detail__frame--${i % 3}`} key={`${photo.id}-${i}`}>
                  <span className="trail-detail__number">{String(i + 2).padStart(2, "0")}</span>
                  <EditorialPhoto
                    photo={photo}
                    href={`/photo/${photo.slug}?from=${encodeURIComponent(`/trails/${trail.slug}`)}`}
                    sizes="(max-width: 768px) 90vw, 72vw"
                  />
                </div>
              ))}
            </section>
          )}
          {(fieldNotes.length > 0 || (trail.favouriteSpots?.length ?? 0) > 0 || trail.days) && (
            <aside className="trail-detail__notes">
              <div className="publication-kicker">
                <span>Field notes</span>
                <span>{trail.days ? `${trail.days} days` : ""}</span>
              </div>
              <div className="trail-detail__notes-grid">
                {fieldNotes.map(([label, text]) => (
                  <div key={label}>
                    <h2>{label}</h2>
                    <p>{text}</p>
                  </div>
                ))}
                {trail.favouriteSpots && trail.favouriteSpots.length > 0 && (
                  <div>
                    <h2>Places remembered</h2>
                    <ul>
                      {trail.favouriteSpots.map((spot) => (
                        <li key={spot}>{spot}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          )}
          {relatedTrails.length > 0 && (
            <section className="trail-detail__elsewhere">
              <div className="publication-kicker">
                <span>Elsewhere on the map</span>
                <span>Continue wandering</span>
              </div>
              {relatedTrails.map((item) => (
                <Link href={`/trails/${item.slug}`} key={item.id}>
                  {item.name}
                  <span>↗</span>
                </Link>
              ))}
            </section>
          )}
          <div className="trail-detail__end">
            <Link href="/trails">← All trails</Link>
            <Link href="/journal">Read the journal ↗</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
