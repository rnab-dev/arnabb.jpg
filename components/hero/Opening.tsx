"use client";

import { useEffect, useRef } from "react";

/** Decorative architectural echoes. The photograph and heading never animate. */
export default function Opening() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const image = document.getElementById("hero-photograph") as HTMLImageElement | null;
    try {
      const seen = sessionStorage.getItem("tol-opening-seen");
      sessionStorage.setItem("tol-opening-seen", "1");
      if (seen || nav?.type !== "navigate" || media.matches || innerHeight < 650 || innerWidth > innerHeight && innerWidth < 900 || connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "") || !image?.complete || !image.naturalWidth || scrollY > 0) return;
    } catch { return; }
    const animations: Animation[] = [];
    let timer: ReturnType<typeof setTimeout>;
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "pagehide", "resize"];
    const finish = () => {
      for (const animation of animations) animation.cancel();
      root.replaceChildren();
      root.dataset.opening = "finished";
      clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, finish);
      media.removeEventListener("change", finish);
    };
    try {
      const mobile = innerWidth < 900;
      const duration = mobile ? 650 : 1250;
      root.dataset.opening = "running";
      for (let i = 0; i < (mobile ? 1 : 3); i++) {
        const arch = document.createElement("div");
        arch.className = "hero__arch";
        root.append(arch);
        animations.push(arch.animate([
          { transform: `translate(${mobile ? -12 : -100 - i * 48}px, ${mobile ? 12 : 28}px) scale(${1.06 + i * .06})`, opacity: 0 },
          { opacity: .38 - i * .08, offset: .18 },
          { transform: "translate(0, 0) scale(1)", opacity: .12, offset: .8 },
          { transform: "translate(0, 0) scale(1)", opacity: 0 },
        ], { duration, delay: i * 45, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }));
      }
      for (const event of events) window.addEventListener(event, finish, { passive: true });
      media.addEventListener("change", finish);
      timer = setTimeout(finish, 1500);
      Promise.all(animations.map(animation => animation.finished)).then(finish).catch(finish);
    } catch { finish(); }
    return finish;
  }, []);
  return <div ref={host} className="hero__opening" aria-hidden="true" />;
}
