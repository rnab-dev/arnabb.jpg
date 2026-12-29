import Link from "next/link";
import Footer from "../navigation/Footer";
import "./editorial-unavailable.css";

export default function EditorialUnavailable({ label, backHref }: { label: string; backHref: string }) {
  return (
    <>
      <main className="editorial-unavailable">
        <div className="publication-container">
          <div className="publication-kicker">
            <span>{label}</span>
            <span>Trails of Light</span>
          </div>
          <h1>
            Temporarily <em>out of view.</em>
          </h1>
          <p>The publication cannot reach its archive right now. Please return shortly.</p>
          <Link href={backHref}>← Back to {label.toLowerCase()}</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
