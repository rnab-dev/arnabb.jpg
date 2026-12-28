"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RouteTheme from "../../components/theme/RouteTheme";
import Footer from "../../components/navigation/Footer";
import "./about.css";

export default function AboutPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mainRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Standard reveal up
      const revealUps = mainRef.current?.querySelectorAll(".reveal-up");
      if (revealUps && revealUps.length > 0) {
        gsap.fromTo(revealUps, {
          opacity: 0,
          y: 30
        }, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: mainRef.current,
            start: "top bottom",
          }
        });
      }

      const revealScrolls = mainRef.current?.querySelectorAll(".reveal-up-scroll");
      if (revealScrolls && revealScrolls.length > 0) {
        gsap.utils.toArray<HTMLElement>(revealScrolls).forEach((elem) => {
          gsap.fromTo(elem, {
            opacity: 0,
            y: 30
          }, {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: elem,
              start: "top 90%",
              toggleActions: "play none none none"
            }
          });
        });
      }

      // Image clip reveals
      const images = mainRef.current?.querySelectorAll(".reveal-clip");
      if (images && images.length > 0) {
        images.forEach((imgWrap) => {
          const img = imgWrap.querySelector("img");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: imgWrap,
              start: "top 85%",
              toggleActions: "play none none none"
            }
          });

          tl.fromTo(imgWrap, 
            { clipPath: "inset(15% 0% 15% 0%)", opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.5, ease: "power3.inOut" }
          );
          
          if (img) {
            tl.fromTo(img,
              { scale: 1.05 },
              { scale: 1, duration: 1.5, ease: "power3.inOut" },
              "<"
            );
          }
        });
      }

      // Horizontal rules
      const rules = mainRef.current?.querySelectorAll(".about-rule");
      if (rules && rules.length > 0) {
        gsap.utils.toArray<HTMLElement>(rules).forEach((rule) => {
          gsap.fromTo(rule,
            { scaleX: 0, transformOrigin: "left center" },
            { 
              scaleX: 1, 
              duration: 1.5, 
              ease: "power3.inOut",
              scrollTrigger: {
                trigger: rule,
                start: "top 90%"
              }
            }
          );
        });
      }

    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <>
      <RouteTheme theme="ivory" />
      <main className="about-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <div className="about-header-meta reveal-up">NOTES</div>
          
          <h1 className="about-defining-statement reveal-up">
            Photography, for me, began with a camera I didn&apos;t really know how to use.
          </h1>

          <div className="about-dominant-image-wrap reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2494.JPG" 
              alt="Silhouette"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 80vw"
              className="about-image"
            />
          </div>

          {/* --- THE FIRST FRAME --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">THE FIRST FRAME</h2>
            <div className="about-section-content reveal-up-scroll">
              <p className="editorial-body">
                I was about ten years old when my father gave our family a Nikon COOLPIX point-and-shoot. It was our first digital camera, and soon after, we travelled to Assam.
              </p>
              <p className="editorial-body">
                At Kaziranga, without understanding anything about technical settings, I tried photographing a bird from a different angle. The image came out slightly blurred. But when my father saw it, he told me he liked my point of view. That moment stayed with me.
              </p>
              <p className="editorial-body">
                It made me realize that photography wasn&apos;t just about knowing how to operate a camera. It was about how you see something.
              </p>
            </div>
          </section>

          <div className="about-image-left reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2216.jpg" 
              alt="Alleyway"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="about-image"
            />
          </div>

          {/* --- ABOUT ARNAB --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">ABOUT ARNAB</h2>
            <div className="about-section-content reveal-up-scroll">
              <p className="editorial-body">
                Arnab Pradhan is a Computer Science student at IIT Patna, currently based between Kolkata and Patna.
              </p>
              <p className="editorial-body">
                He photographs places, people, details, nature, architecture, light, and anything that makes him stop and look twice.
              </p>
            </div>
          </section>

          {/* --- HOW I SEE --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">HOW I SEE</h2>
            <div className="about-section-content reveal-up-scroll">
              <p className="editorial-body">
                I don&apos;t photograph one particular subject. A frame can come from light hitting a wall, a person walking past, the texture of a doorway, a strange coincidence, or an ordinary moment.
              </p>
              <p className="editorial-body">
                The only consistent rule is the feeling that something about the frame deserves to be remembered.
              </p>
            </div>
          </section>

          <div className="about-image-right reveal-clip">
            <Image 
              src="/images/portfolio/IMG_3361.jpg" 
              alt="Stillness"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="about-image"
            />
          </div>

          {/* --- WHAT I PHOTOGRAPH --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">WHAT I PHOTOGRAPH</h2>
            <div className="about-section-content reveal-up-scroll">
              <ul className="about-list">
                <li>PEOPLE</li>
                <li>PLACES</li>
                <li>DETAILS</li>
                <li>NATURE</li>
                <li>STREET</li>
                <li>ARCHITECTURE</li>
                <li>LIGHT</li>
              </ul>
            </div>
          </section>

          {/* --- TRAILS OF LIGHT --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">TRAILS OF LIGHT</h2>
            <div className="about-section-content reveal-up-scroll">
              <p className="editorial-body" style={{ fontSize: "clamp(20px, 2vw, 28px)", lineHeight: 1.4 }}>
                Trails of Light is a collection of moments found along the way — traces of light, places, people and ordinary things that somehow become worth remembering.
              </p>
              <p className="editorial-body" style={{ marginTop: "var(--space-6)" }}>
                It is a visual archive of the things I notice — fragments that make me stop and look twice.
              </p>
            </div>
          </section>

          <div className="about-image-center reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2740.JPG" 
              alt="Expanse"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="about-image"
            />
          </div>

          {/* --- TRAVEL --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">TRAVEL</h2>
            <div className="about-section-content reveal-up-scroll">
              <p className="editorial-body">
                Most places become interesting when you stop trying to see everything. Travel is an essential part of my photographic discovery — walking through Delhi, Kolkata, Rajasthan, Varanasi, Puri, Darjeeling, and Assam.
              </p>
              <Link href="/trails" className="about-link" style={{ marginTop: "var(--space-6)", display: "inline-block" }}>
                EXPLORE TRAILS →
              </Link>
            </div>
          </section>

          {/* --- PROJECTS --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">PROJECTS</h2>
            <div className="about-section-content reveal-up-scroll">
              <div className="about-project-item">
                <Link href="/work/observations" className="about-project-link">OBSERVATIONS</Link>
                <p className="editorial-body">A collection of things noticed without necessarily looking for them.</p>
              </div>
              <div className="about-project-item">
                <Link href="/work/light-studies" className="about-project-link">LIGHT STUDIES</Link>
                <p className="editorial-body">An exploration of light, shadow, reflection and atmosphere.</p>
              </div>
              <div className="about-project-item">
                <Link href="/work/architectural-details" className="about-project-link">ARCHITECTURAL DETAILS</Link>
                <p className="editorial-body">A study of structures, geometry, textures and the details that disappear when looking at a building as a whole.</p>
              </div>
            </div>
          </section>

          {/* --- EQUIPMENT --- */}
          <section className="about-section">
            <h2 className="about-section-title reveal-up-scroll">CAMERA</h2>
            <div className="about-section-content reveal-up-scroll" style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
              <div>
                <p className="editorial-meta">EQUIPMENT</p>
                <p className="editorial-body" style={{ marginTop: "var(--space-2)" }}>Canon EOS R6 Mark II</p>
                <p className="editorial-body">iPhone 17</p>
              </div>
              <div>
                <p className="editorial-meta">EDITING</p>
                <p className="editorial-body" style={{ marginTop: "var(--space-2)" }}>Snapseed</p>
                <p className="editorial-body">Adobe</p>
              </div>
            </div>
          </section>

          {/* --- CONTACT / CLOSING --- */}
          <div className="about-closing reveal-up-scroll">
            <p className="about-closing-statement">
              I&apos;m still learning to see.<br/>
              There will always be another place, another frame, another trail of light.
            </p>
            <div className="about-contact-links">
              <div>
                <span className="editorial-meta">EMAIL</span>
                <a href="mailto:its.arnova@gmail.com" className="about-contact-link">its.arnova@gmail.com</a>
              </div>
              <div>
                <span className="editorial-meta">INSTAGRAM</span>
                <a href="https://www.instagram.com/arnabb.jpg/" target="_blank" rel="noopener noreferrer" className="about-contact-link">@arnabb.jpg</a>
              </div>
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </main>
    </>
  );
}
