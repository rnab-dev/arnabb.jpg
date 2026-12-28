import Image from "next/image";
import Link from "next/link";
import Opening from "./Opening";
import "./hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__room">
        <div className="hero__identity">
          <p className="hero__eyebrow">An independent photography archive</p>
          <h1 id="hero-title">TRAILS<span className="hero__connector">OF</span><span>LIGHT</span></h1>
          <Link className="hero__work" href="/work">Selected works <span aria-hidden="true">↗</span></Link>
        </div>
        <figure className="hero__portrait">
          <Image id="hero-photograph" src="/images/portfolio/IMG_2494.JPG" alt="A dark architectural arch frames a pale monument, open sky and a bird in flight." width={2923} height={3711} sizes="(max-width: 600px) 88vw, (max-width: 900px) 65vw, 40vw" loading="eager" fetchPriority="high" className="hero__image" />
          <figcaption>TRAILS OF LIGHT <span>Photographic studies</span></figcaption>
        </figure>
        <Opening />
      </div>
      <div className="hero__threshold"><span>Places, people & light</span><a href="#archive-introduction">Explore the archive <span aria-hidden="true">↓</span></a></div>
    </section>
  );
}
