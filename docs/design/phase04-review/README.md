# Phase 04 review

## Implementation

The public language uses the homepage's Space Grotesk and Instrument Serif pairing, warm paper, ink, rust accent, editorial rules, and shared labels, links, captions, reading type, containers, and light/dark surfaces. Public tokens and focus states are scoped to pages with the shared navigation; the admin shell keeps its existing styling.

Explore is a full contents page with eight routes, active location, keyboard focus trap and restoration, Escape dismissal, scroll lock, safe-area spacing, and a separate mobile composition. The footer uses verified route, email, and Instagram destinations. Page arrival uses one short CSS movement with visible static content and no delay. Reduced motion removes it. Existing homepage opening and photo selection remain intact.

The homepage first looks for published photo IDs ending `2740`, `3355`, and `2256` for the hero, with the original filename match retained for static data. Missing choices fall back to other published photos. The curated image sets for later sections use the same existing IDs. This is display-side curation; editorial selection needs a later admin decision.

## Browser review

Brave headless browser emulation covered widths **320, 375, 390, 430, 768, 1024, 1280, 1440, 1920** and **844 × 390** landscape. Home, all eight primary public routes, the published Trail and Journal details, and representative Work and photo details were checked at mobile and desktop sizes. The sampled routes had no console page errors or horizontal overflow. The menu, Escape, keyboard focus, Back/Forward, scroll restoration, reduced motion, and navigation without JavaScript were exercised. No real device was available; WebKit was unavailable locally.

The restored database rendered the published `/trails/delhi` and `/journal/the-geometry-of-silence` links and their homepage content. Ten homepage images used Cloudinary sources. The main hero image loaded at its natural **3:4** ratio at mobile and desktop sizes, and selecting frame 02 changed the image.

The production build and TypeScript check passed. Focused lint passed with four existing warnings in the Work detail component. Brave measurements on the **development server only** showed LCP **816 ms / 1,096 ms**, CLS **0 / 0**, and longest sampled interaction event **72 ms / 80 ms** at 390 / 1440 px. The targets are production LCP ≤2,500 ms, CLS ≤0.1, and INP ≤200 ms. These development diagnostics are not production Web Vitals, and sampled event duration is not INP. A local production server could not be started because the approval review rejected that command, so production vitals remain unmeasured.

## Review files

- [Desktop homepage](homepage-desktop.png) · [desktop full page](homepage-desktop-full.png) · [desktop Explore](navigation-desktop.png)
- [Mobile homepage](homepage-mobile.png) · [mobile full page](homepage-mobile-full.png) · [mobile Explore](navigation-mobile.png)
- [Desktop Work → Archive](desktop-work-to-archive.webp) · [Mobile Home → Journal](mobile-home-to-journal.webp)

## Local preview

From the repository root, run `npm run dev`, then open `http://localhost:3000/` in Brave. Use Explore to review the contents menu and routes. The live homepage needs the existing local environment configuration and database connection.
