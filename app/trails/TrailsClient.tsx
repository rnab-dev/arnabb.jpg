import Link from "next/link";
import type { Photo, Trail } from "../../types";
import EditorialPhoto from "../../components/editorial/EditorialPhoto";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "../../components/editorial/editorial-photo.css";
import "./trails-index.css";

interface TrailWithCover {
  trail: Trail;
  coverPhoto: Photo | null;
  photoCount: number;
}

export default function TrailsClient({
  trailsData,
  available,
}: {
  trailsData: TrailWithCover[];
  available: boolean;
}) {
  const [first, ...rest] = trailsData;
  return (
    <>
      <RouteTheme theme="paper" />
      <main className="trails-index publication-paper">
        <div className="publication-container">
          <header className="trails-index__head">
            <div className="publication-kicker">
              <span>Field journeys / {available ? String(trailsData.length).padStart(2, "0") : "—"}</span>
              <span>Trails of Light</span>
            </div>
            <div className="trails-index__intro">
              <h1>
                Places, <em>passed through.</em>
              </h1>
              <p>Photographic journeys shaped by movement, memory and time spent looking.</p>
            </div>
          </header>
          {!first ? (
            <section className="trails-index__empty" aria-live="polite">
              <span className="publication-label">
                {available ? "No journeys published yet" : "Archive temporarily unavailable"}
              </span>
              <h2>
                {available ? "The paths are still being gathered." : "The trails are out of view for now."}
              </h2>
              <p>
                {available
                  ? "Return for the first published journey, or explore the photographic archive."
                  : "We could not reach the publication archive. Please try again shortly."}
              </p>
              <Link className="publication-link" href="/archive">
                Explore the archive ↗
              </Link>
            </section>
          ) : (
            <>
              <article className="trails-feature">
                <div className="trails-feature__photo">
                  {first.coverPhoto && (
                    <EditorialPhoto
                      photo={first.coverPhoto}
                      href={`/trails/${first.trail.slug}`}
                      priority
                      sizes="(max-width: 768px) 90vw, 68vw"
                    />
                  )}
                </div>
                <div className="trails-feature__text">
                  <span className="publication-label">
                    01 / Journey {first.photoCount ? `· ${first.photoCount} photographs` : ""}
                  </span>
                  <h2>
                    <Link href={`/trails/${first.trail.slug}`}>{first.trail.name}</Link>
                  </h2>
                  {first.trail.shortDescription && <p>{first.trail.shortDescription}</p>}
                  <div className="trails-feature__foot">
                    <span>
                      {[first.trail.location, first.trail.country].filter(Boolean).join(", ")}
                      {first.trail.date ? ` · ${first.trail.date}` : ""}
                    </span>
                    <Link className="publication-link" href={`/trails/${first.trail.slug}`}>
                      Follow the trail ↗
                    </Link>
                  </div>
                </div>
              </article>
              {rest.length > 0 && (
                <section className="trails-index__rest" aria-label="Further journeys">
                  <div className="publication-kicker">
                    <span>Further journeys</span>
                    <span>{String(rest.length).padStart(2, "0")}</span>
                  </div>
                  {rest.map(({ trail, coverPhoto, photoCount }, i) => (
                    <article className="trails-index__row" key={trail.id}>
                      <div className="trails-index__row-index">{String(i + 2).padStart(2, "0")}</div>
                      <div className="trails-index__row-photo">
                        {coverPhoto && (
                          <EditorialPhoto
                            photo={coverPhoto}
                            href={`/trails/${trail.slug}`}
                            sizes="(max-width: 768px) 90vw, 44vw"
                          />
                        )}
                      </div>
                      <div className="trails-index__row-text">
                        <span className="publication-label">
                          {[trail.location, trail.country].filter(Boolean).join(", ")}
                          {photoCount ? ` · ${photoCount} photographs` : ""}
                        </span>
                        <h2>
                          <Link href={`/trails/${trail.slug}`}>{trail.name}</Link>
                        </h2>
                        {trail.shortDescription && <p>{trail.shortDescription}</p>}
                        <Link className="publication-link" href={`/trails/${trail.slug}`}>
                          View journey ↗
                        </Link>
                      </div>
                    </article>
                  ))}
                </section>
              )}
            </>
          )}
          <div className="trails-index__close">
            <span>Elsewhere in the publication</span>
            <Link href="/journal">Read the journal ↗</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
