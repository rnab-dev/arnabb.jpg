import Link from "next/link";
import type { Metadata } from "next";
import Footer from "../../components/navigation/Footer";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact — Trails of Light",
  description: "Contact Arnab about photographs, collaborations and conversations.",
};

export default function ContactPage() {
  return (
    <>
      <main className="contact-page publication-paper">
        <div className="publication-container">
          <div className="publication-kicker">
            <span>Contact / Arnab</span>
            <span>Trails of Light</span>
          </div>
          <header className="contact-page__header">
            <span className="publication-label">An open invitation</span>
            <h1>
              Let’s <em>talk.</em>
            </h1>
            <p>About a photograph, a place, a collaboration, or something you noticed along the way.</p>
          </header>
          <section className="contact-page__ways" aria-label="Ways to get in touch">
            <div className="contact-page__row">
              <span className="publication-label">Write</span>
              <a href="mailto:its.arnova@gmail.com">
                its.arnova@gmail.com <span aria-hidden="true">↗</span>
              </a>
              <p>For photography conversations, image use and enquiries.</p>
            </div>
            <div className="contact-page__row">
              <span className="publication-label">Follow</span>
              <a href="https://www.instagram.com/arnabb.jpg/" target="_blank" rel="noopener noreferrer">
                @arnabb.jpg <span aria-hidden="true">↗</span>
              </a>
              <p>Photographs and observations on Instagram.</p>
            </div>
          </section>
          <div className="contact-page__ending">
            <span>Or keep looking</span>
            <Link href="/archive">Explore the archive ↗</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
