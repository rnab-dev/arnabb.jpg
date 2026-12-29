import { orderedHero, type HomepageConfig } from "../../lib/homepage/config";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import type { Photo } from "../../types";
import { publicProject } from "../../lib/public-project";
import {
  getPublishedPhotosWithStatus,
  getPublishedProjectsWithStatus,
  getPublishedTrailsWithStatus,
  getTrailCoverPhoto,
  getPublishedJournalEntriesWithStatus,
  getJournalEntryCoverPhoto,
} from "../../lib/data/queries";
import WanderingHero from "./WanderingHero";
import Footer from "../../components/navigation/Footer";
import EditorialUnavailable from "../../components/editorial/EditorialUnavailable";
import "../../app/home.css";

function PhotoLink({
  photo,
  sizes,
  className = "",
}: {
  photo: Photo;
  sizes: string;
  className?: string;
}) {
  return (
    <Link
      className={`we-photo-link ${className}`}
      href={`/photo/${photo.slug}`}
      aria-label={`View ${photo.title}`}
    >
      <Image
        src={photo.src}
        alt={photo.alt || photo.title}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
      />
      <span>
        {photo.title} <span aria-hidden="true">↗</span>
      </span>
    </Link>
  );
}

export default async function Homepage({ configuration }: { configuration?: HomepageConfig | null }) {
  await connection();
  const [photoResult, projectResult, trailResult, journalResult] = await Promise.all([
    getPublishedPhotosWithStatus(),
    getPublishedProjectsWithStatus(),
    getPublishedTrailsWithStatus(),
    getPublishedJournalEntriesWithStatus(),
  ]);
  if (!photoResult.available || !projectResult.available || !trailResult.available || !journalResult.available) return <EditorialUnavailable label="Home" backHref="/archive" />;
  const photos = photoResult.items;
  const publishedTrails = trailResult.items;
  const publishedJournal = journalResult.items;
  let projects = projectResult.items.flatMap((project) => {
    const eligible = publicProject(project, photos);
    return eligible ? [eligible] : [];
  });
  // Published Cloudinary records use migration public IDs rather than original filenames.
  const findPhoto = (asset: string) =>
    photos.find((photo) => photo.id === `photo-${asset.slice(-4)}` || photo.filename?.toLowerCase().startsWith(asset.toLowerCase()));
  let heroPhotos = [findPhoto("IMG_2740"), findPhoto("IMG_3355"), findPhoto("IMG_2256")].filter(
    (photo): photo is Photo => Boolean(photo),
  );
  if (heroPhotos.length < 3)
    heroPhotos.push(
      ...photos
        .filter((photo) => !heroPhotos.some((item) => item.id === photo.id))
        .slice(0, 3 - heroPhotos.length),
    );
  let sheetPhotos = [findPhoto("IMG_2055"), findPhoto("IMG_2494"), findPhoto("IMG_3355")].filter(
    (photo): photo is Photo => Boolean(photo),
  );
  let closingPhoto =
    findPhoto("IMG_2218") || photos.find((photo) => photo.orientation === "landscape");
  // Local trail and journal fixtures are labelled drafts in their source files.
  let trails = publishedTrails.filter((trail) => !trail.id.startsWith("trail-"));
  let journal = publishedJournal.filter((entry) => !entry.id.startsWith("journal-"));
  if (configuration) {
    const select = <T extends { slug: string }>(slugs: string[], items: T[]) => slugs.flatMap(slug => { const item = items.find(item => item.slug === slug); return item ? [item] : []; });
    heroPhotos = select(orderedHero(configuration), photos);
    sheetPhotos = select(configuration.featured, photos);
    closingPhoto = photos.find(photo => photo.slug === configuration.closing);
    projects = select(configuration.series, projects);
    trails = select(configuration.trails, trails);
    journal = select(configuration.journal, journal);
    if (heroPhotos.length !== configuration.hero.length || sheetPhotos.length !== configuration.featured.length || !closingPhoto || projects.length !== configuration.series.length || trails.length !== configuration.trails.length || journal.length !== configuration.journal.length) return <EditorialUnavailable label="Home" backHref="/archive" />;
  }
  const [trailCovers, journalCovers] = await Promise.all([
    Promise.all(trails.slice(0, 2).map((trail) => getTrailCoverPhoto(trail.id))),
    Promise.all(journal.slice(0, 2).map((entry) => getJournalEntryCoverPhoto(entry))),
  ]);
  const trailsNumber = 2 + Number(projects.length > 0);
  const journalNumber = trailsNumber + Number(trails.length > 0);
  const perspectiveNumber = journalNumber + Number(journal.length > 0);

  return (
    <main className="wandering-home">
      <WanderingHero photos={heroPhotos} />
      {sheetPhotos.length > 0 && (
        <section className="we-section we-looking" id="looking" aria-labelledby="looking-title">
          <div className="we-kicker publication-kicker">
            <span>01 / Looking</span>
            <span>Places · light · ordinary moments</span>
          </div>
          <div className="we-looking-heading">
            <h2 id="looking-title">
              What catches
              <br />
              the <em>eye.</em>
            </h2>
            <p>
              {configuration?.introduction ?? "An ongoing visual record of everyday landscapes, architecture and passing details."}
            </p>
          </div>
          <div className="we-sheet">
            {sheetPhotos.map((photo, index) => (
              <PhotoLink
                key={photo.id}
                photo={photo}
                sizes={
                  index === 0 ? "(max-width: 600px) 80vw, 38vw" : "(max-width: 600px) 44vw, 25vw"
                }
                className={`we-sheet-photo we-sheet-photo--${index + 1}`}
              />
            ))}
          </div>
          <Link className="we-text-link publication-link" href="/archive">
            Enter the archive ↗
          </Link>
        </section>
      )}
      {projects.length > 0 && (
        <section className="we-section we-works" id="selected-works" aria-labelledby="works-title">
          <div className="we-kicker publication-kicker">
            <span>02 / Selected works</span>
            <span>Photographic studies</span>
          </div>
          <div className="we-works-heading">
            <h2 id="works-title">
              Ways of <em>seeing.</em>
            </h2>
            <Link className="we-text-link publication-link" href="/work">
              All selected works ↗
            </Link>
          </div>
          <div className="we-work-list">
            {projects.slice(0, 3).map((project, index) => (
              <article className={`we-work we-work--${index + 1}`} key={project.slug}>
                <div className="we-work-copy">
                  <span className="we-index publication-label">
                    0{index + 1} / {project.category || "Photography"}
                  </span>
                  <h3>
                    <Link href={`/work/${project.slug}`}>{project.title}</Link>
                  </h3>
                  <p>{project.description}</p>
                  <Link className="we-text-link publication-link" href={`/work/${project.slug}`}>
                    View the work ↗
                  </Link>
                </div>
                <div className="we-work-pictures">
                  <PhotoLink photo={index === 1 ? project.secondaries[1] : project.primary} sizes="(max-width: 600px) 85vw, 46vw" />
                  <PhotoLink
                    photo={index === 1 ? project.primary : project.secondaries[0]}
                    sizes="(max-width: 600px) 37vw, 17vw"
                    className="we-work-secondary"
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {trails.length > 0 && (
        <section className="we-section we-trails" id="trails" aria-labelledby="trails-title">
          <div className="we-kicker publication-kicker">
            <span>{String(trailsNumber).padStart(2, "0")} / Trails</span>
            <span>Journeys in photographs</span>
          </div>
          <h2 id="trails-title">
            Following <em>the light.</em>
          </h2>
          <div className="we-trail-list">
            {trails.slice(0, 2).map((trail, index) => {
              const cover = trailCovers[index];
              return (
                <Link className="we-trail" href={`/trails/${trail.slug}`} key={trail.id}>
                  <span className="we-index publication-label">0{index + 1}</span>
                  <span className="we-trail-name">{trail.name}</span>
                  <span className="we-trail-place">
                    {[trail.location, trail.country].filter(Boolean).join(" · ")}
                  </span>
                  {cover && (
                    <Image
                      src={cover.src}
                      alt={cover.alt || trail.name}
                      width={cover.width}
                      height={cover.height}
                      sizes="(max-width: 600px) 34vw, 19vw"
                    />
                  )}
                  <span aria-hidden="true">↗</span>
                </Link>
              );
            })}
          </div>
          <Link className="we-text-link publication-link" href="/trails">
            All trails ↗
          </Link>
        </section>
      )}
      {journal.length > 0 && (
        <section className="we-section we-journal" id="journal" aria-labelledby="journal-title">
          <div className="we-kicker publication-kicker">
            <span>{String(journalNumber).padStart(2, "0")} / Journal</span>
            <span>Words from the archive</span>
          </div>
          <h2 id="journal-title">
            In the <em>margins.</em>
          </h2>
          <div className="we-journal-list">
            {journal.slice(0, 2).map((entry, index) => {
              const cover = journalCovers[index];
              return (
                <article className="we-journal-entry" key={entry.id}>
                  <div>
                    <span className="we-index publication-label">{entry.date || "Journal"}</span>
                    <h3>
                      <Link href={`/journal/${entry.slug}`}>{entry.title}</Link>
                    </h3>
                    <p>{entry.excerpt}</p>
                    <Link className="we-text-link publication-link" href={`/journal/${entry.slug}`}>
                      Read the journal entry ↗
                    </Link>
                  </div>
                  {cover && (
                    <Link href={`/journal/${entry.slug}`} className="we-journal-image">
                      <Image
                        src={cover.src}
                        alt={cover.alt || entry.title}
                        width={cover.width}
                        height={cover.height}
                        sizes="(max-width: 600px) 85vw, 34vw"
                      />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
      <section
        className="we-section we-perspective"
        id="perspective"
        aria-labelledby="perspective-title"
      >
        <div className="we-kicker publication-kicker">
          <span>{String(perspectiveNumber).padStart(2, "0")} / The photographer</span>
          <span>A personal note</span>
        </div>
        <h2 id="perspective-title">
          I&apos;m still learning <em>to see.</em>
        </h2>
        <div>
          <p>
            {configuration?.personalNote ?? "I don't photograph one particular subject. A frame can come from light hitting a wall, a person walking past, the texture of a doorway, a strange coincidence, or an ordinary moment."}
          </p>
          <Link className="we-text-link publication-link" href="/about">
            Read more about the photographer ↗
          </Link>
        </div>
      </section>
      <section className="we-closing" aria-label="Closing photograph and navigation">
        <div className="we-section">
          <p>
            {configuration ? <>{configuration.closingText.slice(0, configuration.closingText.lastIndexOf(" ")+1)}<em>{configuration.closingText.slice(configuration.closingText.lastIndexOf(" ")+1)}</em></> : <>A photograph begins with <em>noticing.</em></>}
          </p>
          {closingPhoto && (
            <PhotoLink
              photo={closingPhoto}
              sizes="(max-width: 600px) 100vw, 91vw"
              className="we-closing-photo"
            />
          )}
        </div>
        <Footer />
      </section>
    </main>
  );
}
