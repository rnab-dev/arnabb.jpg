import Link from "next/link";
import type { JournalEntry, Photo, Trail } from "../../types";
import EditorialPhoto from "../../components/editorial/EditorialPhoto";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "../../components/editorial/editorial-photo.css";
import "./journal-index.css";

interface EntryData {
  entry: JournalEntry;
  coverPhoto: Photo | null;
  trail: Trail | null;
}

export default function JournalClient({
  entriesData,
  available,
}: {
  entriesData: EntryData[];
  available: boolean;
}) {
  const [lead, ...following] = entriesData;
  return (
    <>
      <RouteTheme theme="paper" />
      <main className="journal-index publication-paper">
        <div className="publication-container">
          <header className="journal-index__head">
            <div className="publication-kicker">
              <span>Notes from the road</span>
              <span>{available ? String(entriesData.length).padStart(2, "0") : "—"} writings</span>
            </div>
            <div className="journal-index__intro">
              <span className="publication-label">The Journal / Trails of Light</span>
              <h1>
                What stays <em>with us.</em>
              </h1>
              <p>Essays and field observations on the act of looking, leaving and remembering.</p>
            </div>
          </header>
          {!lead ? (
            <section className="journal-index__empty" aria-live="polite">
              <span className="publication-label">
                {available ? "No essays published yet" : "Journal temporarily unavailable"}
              </span>
              <h2>
                {available
                  ? "The first pages are still being written."
                  : "These pages are out of view for now."}
              </h2>
              <p>
                {available
                  ? "Return for new writings, or explore the journeys already published."
                  : "We could not reach the publication archive. Please try again shortly."}
              </p>
              <Link href="/trails" className="publication-link">
                Explore the trails ↗
              </Link>
            </section>
          ) : (
            <>
              <article className="journal-index__lead">
                <div className="journal-index__lead-copy">
                  <span className="publication-label">
                    Latest essay{lead.entry.date ? ` / ${lead.entry.date}` : ""}
                  </span>
                  <h2>
                    <Link href={`/journal/${lead.entry.slug}`}>{lead.entry.title}</Link>
                  </h2>
                  {lead.entry.excerpt && <p>{lead.entry.excerpt}</p>}
                  {lead.trail && (
                    <span className="journal-index__trail">From the journey: {lead.trail.name}</span>
                  )}
                  <Link href={`/journal/${lead.entry.slug}`} className="publication-link">
                    Read the essay ↗
                  </Link>
                </div>
                {lead.coverPhoto && (
                  <div className="journal-index__lead-photo">
                    <EditorialPhoto
                      photo={lead.coverPhoto}
                      href={`/journal/${lead.entry.slug}`}
                      priority
                      sizes="(max-width: 768px) 90vw, 48vw"
                    />
                  </div>
                )}
              </article>
              {following.length > 0 && (
                <section className="journal-index__following" aria-label="Further reading">
                  <div className="publication-kicker">
                    <span>Further reading</span>
                    <span>Index</span>
                  </div>
                  {following.map(({ entry, coverPhoto, trail }, i) => (
                    <article className="journal-index__item" key={entry.id}>
                      <span className="journal-index__number">{String(i + 2).padStart(2, "0")}</span>
                      <div className="journal-index__item-copy">
                        <span className="publication-label">
                          {entry.date || "Journal"}
                          {trail ? ` / ${trail.name}` : ""}
                        </span>
                        <h2>
                          <Link href={`/journal/${entry.slug}`}>{entry.title}</Link>
                        </h2>
                        {entry.excerpt && <p>{entry.excerpt}</p>}
                        <Link href={`/journal/${entry.slug}`} className="publication-link">
                          Read essay ↗
                        </Link>
                      </div>
                      {coverPhoto && (
                        <div className="journal-index__item-photo">
                          <EditorialPhoto
                            photo={coverPhoto}
                            href={`/journal/${entry.slug}`}
                            sizes="(max-width: 768px) 90vw, 28vw"
                          />
                        </div>
                      )}
                    </article>
                  ))}
                </section>
              )}
            </>
          )}
          <div className="journal-index__close">
            <span>The journeys behind the words</span>
            <Link href="/trails">Explore trails ↗</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
