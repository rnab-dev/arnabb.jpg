import Link from "next/link";
import type { JournalEntry, Photo, Trail } from "../../../types";
import EditorialPhoto from "../../../components/editorial/EditorialPhoto";
import MarkdownBody from "../../../components/editorial/MarkdownBody";
import RouteTheme from "../../../components/theme/RouteTheme";
import Footer from "../../../components/navigation/Footer";
import "../../../components/editorial/editorial-photo.css";
import "./journal-page.css";

export default function JournalEntryClient({
  entry,
  coverPhoto,
  trail,
  relatedPhotos,
  inlinePhotos,
  moreEntries,
}: {
  entry: JournalEntry;
  coverPhoto: Photo | null;
  trail: Trail | null;
  relatedPhotos: Photo[];
  inlinePhotos: Photo[];
  moreEntries: JournalEntry[];
}) {
  const extraPhotos = relatedPhotos.filter(
    (photo) => photo.id !== coverPhoto?.id && !inlinePhotos.some((inline) => inline.id === photo.id),
  );
  const returnHref = `/journal/${entry.slug}`;
  return (
    <>
      <RouteTheme theme="paper" />
      <main className="journal-detail publication-paper">
        <div className="publication-container">
          <nav className="publication-kicker" aria-label="Journal navigation">
            <Link href="/journal">← Journal</Link>
            <span>{entry.date || "Field writing"}</span>
          </nav>
          <header className="journal-detail__head">
            <span className="publication-label">An essay from Trails of Light</span>
            <h1>{entry.title}</h1>
            {entry.excerpt && <p>{entry.excerpt}</p>}
            <div className="journal-detail__head-meta">
              {entry.date && <span>{entry.date}</span>}
              {trail && <Link href={`/trails/${trail.slug}`}>From {trail.name} ↗</Link>}
              {entry.tags?.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          </header>
          {coverPhoto && (
            <div className="journal-detail__cover">
              <EditorialPhoto
                photo={coverPhoto}
                href={`/photo/${coverPhoto.slug}?from=${encodeURIComponent(returnHref)}`}
                priority
                sizes="90vw"
              />
            </div>
          )}
          {entry.body && (
            <article className="journal-detail__body">
              <span className="publication-label">Field notes / {entry.date || "Journal"}</span>
              <MarkdownBody body={entry.body} inlinePhotos={inlinePhotos} returnHref={returnHref} />
            </article>
          )}
          {extraPhotos.length > 0 && (
            <section className="journal-detail__photos">
              <div className="publication-kicker">
                <span>Photographs from this essay</span>
                <span>{String(extraPhotos.length).padStart(2, "0")}</span>
              </div>
              <div className="journal-detail__photos-grid">
                {extraPhotos.map((photo) => (
                  <EditorialPhoto
                    key={photo.id}
                    photo={photo}
                    href={`/photo/${photo.slug}?from=${encodeURIComponent(returnHref)}`}
                    sizes="(max-width: 768px) 90vw, 42vw"
                  />
                ))}
              </div>
            </section>
          )}
          {trail && (
            <div className="journal-detail__trail">
              <span className="publication-label">The journey behind the words</span>
              <Link href={`/trails/${trail.slug}`}>
                {trail.name}
                <span>↗</span>
              </Link>
            </div>
          )}
          {moreEntries.length > 0 && (
            <section className="journal-detail__more">
              <div className="publication-kicker">
                <span>More from the journal</span>
                <span>Continue reading</span>
              </div>
              {moreEntries.map((item) => (
                <Link href={`/journal/${item.slug}`} key={item.id}>
                  {item.title}
                  <span>↗</span>
                </Link>
              ))}
            </section>
          )}
          <div className="journal-detail__end">
            <Link href="/journal">← Journal index</Link>
            <Link href="/trails">Explore trails ↗</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
