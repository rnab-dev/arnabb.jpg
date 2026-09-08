"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Footer from "../../components/navigation/Footer";
import "./about.css";

export default function AboutPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.body.style.backgroundColor = "#111111"; // black theme
      document.body.style.setProperty("--nav-color", "#f3f1eb");
      document.documentElement.style.backgroundColor = "#111111";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const bgColor = "#111111";
    const textColor = "#f3f1eb";
    
    document.body.style.backgroundColor = bgColor;
    document.body.style.setProperty("--nav-color", textColor);
    document.documentElement.style.backgroundColor = bgColor;

    const ctx = gsap.context(() => {
      gsap.to(".reveal-up", {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.1
      });

      const images = document.querySelectorAll(".reveal-clip");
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
    }, mainRef);

    return () => {
      ctx.revert();
      document.body.style.backgroundColor = "";
      document.documentElement.style.backgroundColor = "";
    };
  }, []);

  return (
    <main className="about-page" ref={mainRef}>
      <div className="editorial-container">
        <div className="editorial-grid">
          
          <header className="about-header">
            <div className="editorial-meta reveal-up">INFORMATION</div>
            <h1 className="about-title reveal-up">
              A visual archive of light, geometry, and transient details observed through photography.
            </h1>
          </header>

          <div className="about-content reveal-up">
            <p>
              Trails of Light is an independent photography practice based in India. The work is grounded in the quiet observation of ordinary environments, seeking structural clarity and the subtle shifts of natural light. 
            </p>
            <br />
            <p>
              This ongoing visual archive serves as a living document of places, details, and transient moments encountered over time.
            </p>

            <div className="about-details reveal-up">
              <div className="about-detail-item">
                <span>LOCATION</span>
                <span>INDIA</span>
              </div>
              <div className="about-detail-item">
                <span>PRACTICE</span>
                <span>PHOTOGRAPHY</span>
              </div>
              <div className="about-detail-item">
                <span>FOCUS</span>
                <span>LIGHT / GEOMETRY</span>
              </div>
            </div>
          </div>

          <div className="about-image-wrap reveal-clip">
            <Image 
              src="/images/portfolio/IMG_2441.jpg" 
              alt="Trails of Light"
              fill
              sizes="(max-width: 768px) 100vw, 30vw"
              className="about-image"
            />
          </div>

        </div>
      </div>
      <Footer />
    </main>
  );
}
