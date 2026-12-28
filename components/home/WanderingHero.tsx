"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Photo } from "../../types";

export default function WanderingHero({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const animationsRef = useRef<Animation[]>([]);
  const ghostRef = useRef<HTMLImageElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runningRef = useRef(false);

  const stop = useCallback(() => {
    animationsRef.current.forEach((animation) => {
      animation.cancel();
    });
    animationsRef.current = [];
    ghostRef.current?.remove();
    ghostRef.current = null;
    if (timerRef.current) clearTimeout(timerRef.current);
    runningRef.current = false;
  }, []);

  useEffect(() => {
    if (photos.length === 0) return;
    const image = imageRef.current;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    let eligible = false;
    try {
      eligible = !sessionStorage.getItem("we-production-opening");
    } catch {
      /* static hero remains visible */
    }
    if (
      !eligible ||
      media.matches ||
      connection?.saveData ||
      /^(slow-2g|2g)$/.test(connection?.effectiveType ?? "") ||
      navigation?.type === "back_forward" ||
      scrollY > 0
    )
      return;

    let animationFrame = 0;
    const play = () => {
      if (
        !image?.complete ||
        !image.naturalWidth ||
        !headingRef.current ||
        !statementRef.current ||
        !buttonsRef.current[0] ||
        media.matches
      )
        return;
      try {
        sessionStorage.setItem("we-production-opening", "1");
      } catch {
        /* continue */
      }
      const rect = image.getBoundingClientRect();
      const thumb = buttonsRef.current[0]?.querySelector("img")?.getBoundingClientRect();
      if (!rect.width || !thumb?.width) return;
      runningRef.current = true;
      const mobile = innerWidth < 600;
      const animate = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
        animationsRef.current.push(element.animate(frames, { ...options, fill: "backwards" }));
      };
      buttonsRef.current.forEach((button, index) => {
        if (button)
          animate(
            button,
            [
              { opacity: 0.25, transform: `translateY(${index % 2 ? 18 : -18}px)` },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 420, delay: index * 70, easing: "cubic-bezier(.22,1,.36,1)" },
          );
      });
      animate(image, [{ opacity: 0.32 }, { opacity: 1 }], {
        duration: mobile ? 530 : 820,
        delay: 120,
      });
      animate(
        headingRef.current,
        [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 540, delay: mobile ? 120 : 260, easing: "cubic-bezier(.22,1,.36,1)" },
      );
      animate(
        statementRef.current,
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 430, delay: mobile ? 260 : 520 },
      );
      const ghost = document.createElement("img");
      ghost.src = image.currentSrc || image.src;
      ghost.alt = "";
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, {
        position: "fixed",
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        objectFit: "cover",
        pointerEvents: "none",
        zIndex: "90",
        transformOrigin: "top left",
      });
      document.body.append(ghost);
      ghostRef.current = ghost;
      animate(
        ghost,
        [
          {
            transform: `translate(${thumb.left - rect.left}px,${thumb.top - rect.top}px) scale(${thumb.width / rect.width},${thumb.height / rect.height})`,
            opacity: 0.9,
          },
          { transform: "translate(0,0) scale(1)", opacity: 1, offset: 0.82 },
          { transform: "translate(0,0) scale(1)", opacity: 0 },
        ],
        { duration: mobile ? 620 : 1000, easing: "cubic-bezier(.22,1,.36,1)" },
      );
      timerRef.current = setTimeout(stop, 1200);
      Promise.all(animationsRef.current.map((animation) => animation.finished))
        .then(stop)
        .catch(stop);
    };
    const schedule = () => { animationFrame = requestAnimationFrame(play); };
    if (image?.complete) schedule();
    else image?.addEventListener("load", schedule, { once: true });
    const interrupt = () => {
      if (runningRef.current) stop();
    };
    const events = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
      "pagehide",
      "resize",
    ];
    events.forEach((event) => {
      window.addEventListener(event, interrupt, { passive: true });
    });
    media.addEventListener("change", interrupt);
    return () => {
      image?.removeEventListener("load", schedule);
      cancelAnimationFrame(animationFrame);
      events.forEach((event) => {
        window.removeEventListener(event, interrupt);
      });
      media.removeEventListener("change", interrupt);
      stop();
    };
  }, [photos, stop]);

  const choose = (index: number) => {
    stop();
    setActive(index);
  };
  const onFrameKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + photos.length) % photos.length;
    choose(next);
    buttonsRef.current[next]?.focus();
  };
  const selected = photos[active];
  return (
    <section className="we-hero" aria-labelledby="we-hero-title">
      <div className="we-hero-stage">
        <div className="we-hero-heading" ref={headingRef}>
          <p className="we-index publication-label">A personal visual archive</p>
          <h1 id="we-hero-title">
            TRAILS <em>OF</em> LIGHT<span>.</span>
          </h1>
        </div>
        <div className="we-hero-statement" ref={statementRef}>
          <span aria-hidden="true">✳</span>
          <p>Photographs of places, people, light &amp; ordinary moments.</p>
        </div>
        {selected && (
          <figure className="we-hero-photo">
            <Image
              ref={imageRef}
              key={selected.id}
              src={selected.src}
              alt={selected.alt || selected.title}
              width={selected.width}
              height={selected.height}
              sizes="(max-width: 600px) 78vw, (max-width: 1024px) 50vw, 35vw"
              loading={active === 0 ? "eager" : "lazy"}
              fetchPriority={active === 0 ? "high" : "auto"}
              className="we-hero-image"
            />
            <figcaption>
              <Link href={`/photo/${selected.slug}`}>{selected.title} ↗</Link>
              <span>
                0{active + 1} — 0{photos.length}
              </span>
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <fieldset className="we-selector">
            <legend className="we-selector-label">
              Select a frame <span aria-hidden="true">↘</span>
            </legend>
            <div className="we-selector-frames">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  ref={(node) => {
                    buttonsRef.current[index] = node;
                  }}
                  type="button"
                  className={`we-frame${index === active ? " is-active" : ""}`}
                  onClick={() => choose(index)}
                  onKeyDown={(event) => onFrameKeyDown(event, index)}
                  aria-label={`Frame ${index + 1}: ${photo.title}`}
                  aria-pressed={index === active}
                >
                  <Image
                    src={photo.src}
                    alt=""
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 600px) 18vw, 70px"
                  />
                  <span>0{index + 1}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <div className="we-hero-foot">
          <span>Looking is a way of remembering.</span>
          <a href="#looking">Keep looking ↓</a>
        </div>
      </div>
    </section>
  );
}
