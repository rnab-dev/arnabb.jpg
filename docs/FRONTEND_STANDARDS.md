# TRAILS OF LIGHT — Frontend Engineering & Editorial Quality Standards

These standards govern all public-facing frontend development on `feat/editorial-experience-v2` and subsequent phases.

## 1. Visual Craft & Editorial Restraint

- **Photography is the primary subject.** Typography, layout, navigation, and motion exist solely to frame, pace, and contextualize the photographs.
- **Avoid generic aesthetics.** Do not introduce generic AI-generated visual motifs, repetitive card-based layouts, glassmorphism, decorative gradients, glowing borders, or unnecessary visual effects.
- **Preserve the established identity.** Anchor color decisions in the existing design tokens (`#111111`, `#0B0B0B`, `#F1EFE8`, `#D8D8D5`, `#D2AF42`) and typography (`Playfair Display`, `JetBrains Mono`).
- **Use sharp editorial framing.** Favor clean aspect ratios, deliberate asymmetry, natural photographic color (no artificial CSS color grading), and quiet metadata.

## 2. Responsive Art Direction

- **Desktop and mobile require intentional art direction.** Mobile must not feel like a compressed desktop website.
- Design and verify across representative viewports:
  - `375 × 812` (compact phone)
  - `390 × 844` (standard phone)
  - `430 × 932` (large phone)
  - `768 × 1024` (tablet)
  - `1440 × 900` (laptop/desktop)
  - `1920 × 1080` (widescreen desktop)
- Prevent horizontal overflow, clipped typography, overlapping metadata, and undersized touch targets (< 44 × 44px).

## 3. Motion & Interaction

- **Motion must be purposeful and interruptible.** Every transition should support the photographic narrative.
- **Opening animations must never obstruct access.** Visitors must be able to read, scroll, or navigate promptly without artificial delays.
- **Respect `prefers-reduced-motion`.** Disable or simplify scroll-triggered and entrance animations when reduced motion is requested.
- **Preserve native scrolling and browser navigation.** Do not trap scroll positions, break browser back/forward history, or leave invisible overlays intercepting clicks.
- Scope GSAP selectors inside `gsap.context()` with proper cleanup on unmount.

## 4. Performance & Architecture

- **Use responsive image delivery.** Always provide valid `sizes`, non-zero aspect ratios / parent dimensions for `fill` images, and appropriate `priority` only for above-the-fold hero imagery.
- **Avoid unnecessary client-side JavaScript.** Prefer React Server Components where interactivity is not required; keep client boundaries narrow.
- **Protect layout stability.** Reserve space for images and async content to prevent layout shifts (CLS).
- **Avoid redundant dependencies.** Remove unused animation or utility packages rather than accumulating overlapping libraries.

## 5. Verification Discipline

- **Verify visual changes in a real browser.** Inspect rendered screenshots, console output, network failures, horizontal overflow, and animation behavior across desktop and mobile viewports.
- **Never claim unexecuted tests passed.** Clearly distinguish runtime verification from static code inspection in every report.
- Run before completing any phase:
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run build`
  - Route smoke tests & browser visual checks
