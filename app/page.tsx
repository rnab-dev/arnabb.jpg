import Hero from "../components/hero/Hero";
import ArchiveIntro from "../components/archive/ArchiveIntro";
import PhotoArchive from "../components/archive/PhotoArchive";
import Footer from "../components/navigation/Footer";
import "../components/hero/hero.css";

export default function Home() {
  return (
    <main>
      <Hero />
      <ArchiveIntro />
      <PhotoArchive />
      <Footer />
    </main>
  );
}
