# Phase 03 — production homepage review

Run `npm run dev` at the repository root and open `http://localhost:3000`. The photographic opening runs once per browser session; open a new private window to review it again. The frame selector supports touch, click, Tab and left/right arrow keys. The global **Explore** menu closes with Escape.

## Captures

- Hero: [desktop](hero-1440.png) · [mobile](hero-390.png)
- Full page: [desktop](full-1440.png) · [mobile](full-390.png)
- Navigation: [desktop](nav-1440.png) · [mobile](nav-390.png)
- Opening recording: [desktop](opening-1440.webp) · [mobile](opening-390.webp)

Brave checks covered widths 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px, plus a short landscape viewport. The tested layouts had no horizontal overflow or page errors. Desktop and mobile images decoded without failures. Reduced motion, JavaScript-disabled content, menu dismissal, keyboard photo selection, TypeScript, focused lint and the production build passed.

The configured MongoDB host was unreachable during review. The homepage uses the existing public photo and project fallbacks. Local Trails and Journal fixtures are explicitly marked as drafts, so those sections are rendered only when verified published database records are available. The homepage is request-rendered so published records can appear once the database is reachable.
