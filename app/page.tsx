import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import localFont from "next/font/local";
import type { Photo } from "../types";
import {
  getAllPublishedPhotos,
  getPublishedProjects,
  getPublishedTrails,
  getTrailCoverPhoto,
  getPublishedJournalEntries,
  getJournalEntryCoverPhoto,
} from "../lib/data/queries";
import WanderingHero from "../components/home/WanderingHero";
import "./home.css";

const space = localFont({
  src: "../assets/fonts/SpaceGrotesk.ttf",
  variable: "--we-space",
  display: "swap",
  weight: "300 700",
});
const instrument = localFont({
  src: "../assets/fonts/InstrumentSerif-Italic.ttf",
  variable: "--we-instrument",
  display: "swap",
  style: "italic",
});
export const metadata: Metadata = {
  title: "Trails of Light — An independent photographic archive",
  description: "Photographs of places, people, light and ordinary moments.",
};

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

export default async function Home() {
  await connection();
  const [photos, projects, publishedTrails, publishedJournal] = await Promise.all([
    getAllPublishedPhotos(),
    getPublishedProjects(),
    getPublishedTrails(),
    getPublishedJournalEntries(),
  ]);
  const findPhoto = (filename: string) =>
    photos.find((photo) => photo.filename?.toLowerCase().startsWith(filename.toLowerCase()));
  const heroPhotos = [findPhoto("IMG_2740"), findPhoto("IMG_3355"), findPhoto("IMG_2256")].filter(
    (photo): photo is Photo => Boolean(photo),
  );
  if (heroPhotos.length < 3)
    heroPhotos.push(
      ...photos
        .filter((photo) => !heroPhotos.some((item) => item.id === photo.id))
        .slice(0, 3 - heroPhotos.length),
    );
  const sheetPhotos = [findPhoto("IMG_2055"), findPhoto("IMG_2494"), findPhoto("IMG_3355")].filter(
    (photo): photo is Photo => Boolean(photo),
  );
  const closingPhoto =
    findPhoto("IMG_2218") || photos.find((photo) => photo.orientation === "landscape");
  // Local trail and journal fixtures are labelled drafts in their source files.
  const trails = publishedTrails.filter((trail) => !trail.id.startsWith("trail-"));
  const journal = publishedJournal.filter((entry) => !entry.id.startsWith("journal-"));
  const [trailCovers, journalCovers] = await Promise.all([
    Promise.all(trails.slice(0, 2).map((trail) => getTrailCoverPhoto(trail.id))),
    Promise.all(journal.slice(0, 2).map((entry) => getJournalEntryCoverPhoto(entry))),
  ]);
  const trailsNumber = 2 + Number(projects.length > 0);
  const journalNumber = trailsNumber + Number(trails.length > 0);
  const perspectiveNumber = journalNumber + Number(journal.length > 0);

  return (
    <main className={`wandering-home ${space.variable} ${instrument.variable}`} id="top">
      <WanderingHero photos={heroPhotos} />
      {sheetPhotos.length > 0 && (
        <section className="we-section we-looking" id="looking" aria-labelledby="looking-title">
          <div className="we-kicker">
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
              An ongoing visual record of everyday landscapes, architecture and passing details.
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
          <Link className="we-text-link" href="/archive">
            Enter the archive ↗
          </Link>
        </section>
      )}
      {projects.length > 0 && (
        <section className="we-section we-works" id="selected-works" aria-labelledby="works-title">
          <div className="we-kicker">
            <span>02 / Selected works</span>
            <span>Photographic studies</span>
          </div>
          <div className="we-works-heading">
            <h2 id="works-title">
              Ways of <em>seeing.</em>
            </h2>
            <Link className="we-text-link" href="/work">
              All selected works ↗
            </Link>
          </div>
          <div className="we-work-list">
            {projects.slice(0, 3).map((project, index) => (
              <article className={`we-work we-work--${index + 1}`} key={project.slug}>
                <div className="we-work-copy">
                  <span className="we-index">
                    0{index + 1} / {project.category || "Photography"}
                  </span>
                  <h3>
                    <Link href={`/work/${project.slug}`}>{project.title}</Link>
                  </h3>
                  <p>{project.description}</p>
                  <Link className="we-text-link" href={`/work/${project.slug}`}>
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
          <div className="we-kicker">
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
                  <span className="we-index">0{index + 1}</span>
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
          <Link className="we-text-link" href="/trails">
            All trails ↗
          </Link>
        </section>
      )}
      {journal.length > 0 && (
        <section className="we-section we-journal" id="journal" aria-labelledby="journal-title">
          <div className="we-kicker">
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
                    <span className="we-index">{entry.date || "Journal"}</span>
                    <h3>
                      <Link href={`/journal/${entry.slug}`}>{entry.title}</Link>
                    </h3>
                    <p>{entry.excerpt}</p>
                    <Link className="we-text-link" href={`/journal/${entry.slug}`}>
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
        <div className="we-kicker">
          <span>{String(perspectiveNumber).padStart(2, "0")} / The photographer</span>
          <span>A personal note</span>
        </div>
        <h2 id="perspective-title">
          I&apos;m still learning <em>to see.</em>
        </h2>
        <div>
          <p>
            I don&apos;t photograph one particular subject. A frame can come from light hitting a
            wall, a person walking past, the texture of a doorway, a strange coincidence, or an
            ordinary moment.
          </p>
          <Link className="we-text-link" href="/about">
            Read more about the photographer ↗
          </Link>
        </div>
      </section>
      <section className="we-closing" aria-label="Closing photograph and navigation">
        <div className="we-section">
          <p>
            A photograph begins with <em>noticing.</em>
          </p>
          {closingPhoto && (
            <PhotoLink
              photo={closingPhoto}
              sizes="(max-width: 600px) 100vw, 91vw"
              className="we-closing-photo"
            />
          )}
        </div>
        <footer className="we-footer">
          <Link href="/" className="we-footer-brand">
            <span aria-hidden="true">✳</span> TRAILS OF LIGHT
          </Link>
          <nav aria-label="Footer navigation">
            <Link href="/work">Works</Link>
            <Link href="/trails">Trails</Link>
            <Link href="/journal">Journal</Link>
            <Link href="/archive">Archive</Link>
            <Link href="/about">About</Link>
          </nav>
          <div>
            <a href="mailto:its.arnova@gmail.com">Email ↗</a>
            <a
              href="https://www.instagram.com/arnabb.jpg/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram ↗
            </a>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </section>
    </main>
  );
}
