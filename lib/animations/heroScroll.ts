// lib/animations/heroScroll.ts

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register the ScrollTrigger plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Initialise the scroll‑driven animation for the Hero component.
 * This function should be called once (e.g., in a `useEffect` inside Hero).
 * It creates a GSAP timeline that is scrubbed with scroll progress and
 * pins the hero section while the internal elements transform.
 *
 * The animation respects the `prefers-reduced-motion` media query – when the
 * user prefers reduced motion the timeline is not created.
 */
export function initHeroScroll() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Do nothing – reduced motion requested.
    return;
  }

  const isMobile = window.innerWidth <= 768;

  // Use GSAP context for automatic cleanup on component unmount.
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
        pin: true,
        // Ensure the animation does not stall on fast scroll.
        anticipatePin: 1,
      },
    });

    // 1. Photograph wrapper translates upward while the image subtly zooms
    tl.fromTo(
      ".hero__image-wrapper",
      { y: 0 },
      { y: isMobile ? "-15vh" : "-25vh", ease: "none" },
      0
    );
    tl.fromTo(
      ".hero__image",
      { scale: 1 },
      { scale: 1.06, ease: "none" },
      0
    );

    // 2. TRAILS (top title) moves slower, laterally and upwards
    tl.fromTo(
      ".hero__title--top",
      { y: 0, x: 0, color: "#F1EFE8", opacity: 1 },
      { 
        y: isMobile ? "-10vh" : "-12vh", 
        x: "-4vw", 
        color: "#111111",
        opacity: 0,
        ease: "power1.inOut" 
      },
      0
    );

    // 3. OF (middle title) shifts slightly
    tl.fromTo(
      ".hero__title--middle",
      { y: 0, x: 0, color: "#F1EFE8", opacity: 1 },
      { 
        y: isMobile ? "-12vh" : "-16vh", 
        x: "2vw", 
        color: "#111111",
        opacity: 0,
        ease: "power1.inOut" 
      },
      0
    );

    // 4. LIGHT (bottom title) moves faster diagonally, clearing the screen
    tl.fromTo(
      ".hero__title--bottom",
      { y: 0, x: 0, color: "#F1EFE8", opacity: 1 },
      { 
        y: isMobile ? "-15vh" : "-22vh", 
        x: "6vw", 
        color: "#111111",
        opacity: 0,
        ease: "power2.in" 
      },
      0
    );

    // 4. Metadata marginalia fades and displaces subtly
    tl.fromTo(
      ".hero__meta",
      { opacity: 1, y: 0 },
      {
        opacity: 0,
        y: -40,
        ease: "none",
      },
      0
    );

    // Background transition – seamlessly crossfade to the ivory of ArchiveIntro
    tl.fromTo(
      ".hero",
      { backgroundColor: "#0b0b0b" },
      { backgroundColor: "#F1EFE8", ease: "none" },
      0
    );

    // Nav color transition – transition later in the scroll so it stays readable
    // against the interpolating background.
    tl.fromTo(
      document.body,
      { "--nav-color": "#f3f1eb" },
      { "--nav-color": "#111111", ease: "power2.inOut" },
      0.4 // Delay the start of this transition
    );
  });

  // Return a cleanup function to be called on component unmount.
  return () => {
    ctx.revert(); // Clean up all GSAP animations & ScrollTriggers created in this context.
  };
}
