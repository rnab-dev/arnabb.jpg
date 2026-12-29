import Link from "next/link";
import "./footer.css";

const links = [
  { label: "Selected Works", href: "/work" },
  { label: "Archive", href: "/archive" },
  { label: "Trails", href: "/trails" },
  { label: "Journal", href: "/journal" },
  { label: "About", href: "/about" },
  { label: "Information", href: "/information" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return <footer className="editorial-footer">
    <div className="publication-container footer-shell">
      <div className="footer-intro">
        <Link href="/" className="footer-brand" aria-label="Trails of Light, home"><span className="footer-brand__symbol" aria-hidden="true">✳</span><span>TRAILS<br />OF LIGHT</span></Link>
        <p>An independent photographic archive of places, people, light and ordinary moments.</p>
      </div>
      <nav className="footer-nav" aria-label="Footer pages">
        {links.map(link => <Link key={link.href} href={link.href}>{link.label} <span aria-hidden="true">↗</span></Link>)}
      </nav>
      <div className="footer-contact"><a href="mailto:its.arnova@gmail.com">Email ↗</a><a href="https://www.instagram.com/arnabb.jpg/" target="_blank" rel="noopener noreferrer">Instagram ↗</a></div>
      <div className="footer-bottom"><span>TRAILS OF LIGHT / VISUAL ARCHIVE</span><span className="footer-signature">by Arnab</span><a href="#top">Back to top ↑</a></div>
    </div>
  </footer>;
}
