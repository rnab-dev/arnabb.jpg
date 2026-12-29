import Link from "next/link";
import type { Metadata } from "next";
import Footer from "../../components/navigation/Footer";
import "./information.css";

export const metadata: Metadata = {
  title: "Information — Trails of Light",
  description: "A guide to the photographic archive, its series, journeys and writings.",
};

const sections = [
  {
    number: "01",
    title: "Selected Works",
    href: "/work",
    description: "Curated photography series. Each brings photographs together as a considered body of work.",
  },
  {
    number: "02",
    title: "Archive",
    href: "/archive",
    description: "The complete published photographic collection, open to browse and search.",
  },
  {
    number: "03",
    title: "Trails",
    href: "/trails",
    description:
      "Travel experiences told through photographs, observations and practical notes from Arnab or approved contributors.",
  },
  {
    number: "04",
    title: "Journal",
    href: "/journal",
    description: "Essays, personal stories and notes on the things noticed along the way.",
  },
];

export default function InformationPage() {
  return (
    <>
      <main className="information-page publication-paper">
        <div className="publication-container">
          <header className="information-page__header">
            <div className="publication-kicker">
              <span>Information / 04 parts</span>
              <span>Trails of Light</span>
            </div>
            <div className="information-page__intro">
              <h1>
                A guide to <em>the archive.</em>
              </h1>
              <p>
                Trails of Light is an independent photographic publication. These four spaces offer different
                ways into the same growing collection.
              </p>
            </div>
          </header>
          <nav className="information-page__index" aria-label="Explore the publication">
            {sections.map((section) => (
              <Link href={section.href} className="information-page__item" key={section.href}>
                <span className="information-page__number">{section.number}</span>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
                <span className="information-page__arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            ))}
          </nav>
          <section className="information-page__practical" aria-labelledby="information-practical">
            <div className="publication-kicker">
              <span>Questions &amp; contributions</span>
              <span>In conversation</span>
            </div>
            <div>
              <h2 id="information-practical">
                A note on photographs <em>and people.</em>
              </h2>
              <div className="information-page__practical-copy">
                <p>
                  The photographs here are presented as part of this archive. For image use or attribution
                  questions, write to Arnab directly.
                </p>
                <p>
                  Trails can include experiences from Arnab or approved contributors. If you have a
                  contribution or collaboration in mind, start a conversation.
                </p>
                <Link href="/contact" className="publication-link">
                  Contact Arnab ↗
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
