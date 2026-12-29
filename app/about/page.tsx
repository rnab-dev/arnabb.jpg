import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Footer from "../../components/navigation/Footer";
import "./about.css";

export const metadata: Metadata = {
  title: "About Arnab — Trails of Light",
  description: "A personal note on wandering, observation and the photographs that stay with us.",
};

export default function AboutPage() {
  return (
    <>
      <main className="about-page publication-paper">
        <div className="publication-container">
          <header className="about-page__header">
            <div className="publication-kicker">
              <span>About / Arnab</span>
              <span>Trails of Light</span>
            </div>
            <div className="about-page__opening">
              <div>
                <span className="publication-label">A personal note</span>
                <h1>
                  Still learning <em>to see.</em>
                </h1>
              </div>
              <p>
                I’m Arnab. I photograph the things that make me pause: a shift in light, a passing figure, the
                shape of a familiar place seen differently.
              </p>
            </div>
          </header>

          <section className="about-page__story" aria-labelledby="about-first-frame">
            <figure className="about-page__portrait">
              <Image
                src="/images/portfolio/IMG_2494.JPG"
                alt="A bird seen through an arch above the Taj Mahal"
                width={2923}
                height={3711}
                priority
                sizes="(max-width: 700px) 90vw, 41vw"
              />
              <figcaption>From the photographic archive / 01</figcaption>
            </figure>
            <div className="about-page__story-copy">
              <span className="publication-label">01 / The first frame</span>
              <h2 id="about-first-frame">
                It began with a different <em>point of view.</em>
              </h2>
              <p>
                When I was about ten, my father gave our family a Nikon COOLPIX. On a trip to Kaziranga, I
                tried to photograph a bird from another angle. The picture was a little blurred. My father
                liked the way I had seen it.
              </p>
              <p>
                That stayed with me. A photograph could be more than a record of what was there. It could hold
                the way someone had stopped to look.
              </p>
            </div>
          </section>

          <section className="about-page__observations" aria-labelledby="about-observations">
            <div className="publication-kicker">
              <span>02 / What I follow</span>
              <span>Wandering / observing</span>
            </div>
            <div className="about-page__observations-body">
              <h2 id="about-observations">
                No single subject. Just the feeling that something <em>might stay.</em>
              </h2>
              <div>
                <p>
                  Light on a wall. A person passing. A doorway, a texture, a quiet coincidence. I tend to
                  notice these things when I’m walking without a fixed idea of what I should find.
                </p>
                <p>
                  Trails of Light is where those frames gather: people, places and ordinary moments that ask
                  for a second look.
                </p>
                <Link href="/archive" className="publication-link">
                  Explore the archive ↗
                </Link>
              </div>
            </div>
          </section>

          <div className="about-page__closing">
            <figure>
              <Image
                src="/images/portfolio/IMG_2270.jpg"
              alt="India Gate beneath a pale sky"
                width={2856}
                height={2856}
                sizes="(max-width: 700px) 55vw, 25vw"
              />
              <figcaption>From the photographic archive / 02</figcaption>
            </figure>
            <div>
              <span className="publication-label">The journey continues</span>
              <p>There will always be another place, another frame, another trail of light.</p>
              <Link href="/work" className="publication-link">
                See selected works ↗
              </Link>
              <Link href="/contact" className="publication-link">
                Get in touch ↗
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
