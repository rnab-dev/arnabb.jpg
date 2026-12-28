# Phase 02 — Through the Frame

Implemented on `feat/editorial-experience-v2`. Phase 01 preserved at `d202406`. No push, deployment, database changes or content reassignment. Awaiting visual approval before the rest of the homepage.

## Selected opening
A — Architectural threshold: three fine ochre architectural outlines move from the space between title and photograph toward the portrait, converging and fading. This suggests successive thresholds without concealing or replacing the image. Desktop duration 1250ms plus 45ms staggering; mobile uses one outline over 650ms. The title remains readable and stationary. The image remains intact and stationary. This is a decorative architectural gesture, not an image mask or zoom through the actual photograph.

B — Editorial frame migration: rectangular ivory frames cross a longer distance from the typography field toward the photograph. Reviewed at 390 and 1440px. Rejected because the rectangles compete with the photographed arch and feel more like generic framing. Local prototypes use fallback typography and are motion studies, not exact production font proofs. Only A exists in production.

Both variations: `.audit/phase02/variation-a.html` and `variation-b.html`; open directly in a browser and use Replay. They load the actual local photograph. Comparison captures: `variation-{a,b}-{390,1440}.png`. The local prototypes intentionally permit replay; production eligibility rules are separate.

## Composition
Desktop: twelve-column room; brand on columns 1–6, portrait on 8–12; controlled maximum photograph width and reduced scale at laptop heights. Label identifies the site as an independent photography archive. Selected Works is directly accessible. No slogan or fabricated metadata. The complete 2923×3711 source, including the arch and lower edge, is displayed at its natural ratio. A quiet bottom rule introduces the existing archive introduction.

Phone: staggered TRAILS / OF / LIGHT, work link before the full portrait, generous image scale and natural page height. Tablet uses a wider typographic line and narrower portrait. No forced screen fit. Short landscape uses static presentation. The existing Playfair and JetBrains fonts remain in use; no fonts or dependencies added.

## Implementation and safeguards
- `Hero.tsx` is now a Server Component with one semantic h1 and a visible eager image with high fetch priority and responsive sizes.
- `Opening.tsx` is the small client island. Web Animations API animates only decorative transforms/opacity; no GSAP dependency needed for this gesture.
- Final content is server-rendered. No duplicate photo, extra image request, full-screen overlay, opacity-zero content or blocking decode wait.
- Fresh navigation only, once per session. Reload/history restoration, seen visits, reduced motion, unavailable session storage, incomplete/broken image, short screens, save-data and detected 2G/3G skip the effect. Returning in a new browser session can run again.
- Input cancels immediately: pointer, keyboard, wheel, touch, scroll, resize and pagehide. Route unmount cancels. A preference change cancels. Hard cleanup at 1500ms; completed animations remove their nodes earlier. Decorative host is aria-hidden and pointer-events:none.
- Network throttling does not necessarily change the browser's effectiveType signal. Our throttled tests sometimes still ran the effect because the hero was ready; the page did not wait for it. Slow image and failure paths skip when the image is incomplete.
- Existing accessible menu focus trapping and Escape behaviour retained. Header default hidden animation removed; mobile Menu explicitly occupies column 3. Safe-area top padding added. Homepage header uses solid black for consistent contrast as the visitor scrolls.
- Native scrolling restored by removing the global SmoothScroll wrapper. The unused Lenis component/package remains for now; no route-level forced scroll-to-top effect runs through that wrapper.

## Hidden-content investigation
Before changes, actual scrolling at 390 and 1440px made the intro and first project headings fully visible (computed opacity 1). Thus the baseline full-page blank regions were not proof that ordinary scrolling was broken. However, intro CSS defaulted to opacity zero and project GSAP timelines immediately hid content pending scroll, making initialization/no-JS failure unsafe.

Removed homepage intro/project reveal timelines and intro hidden defaults. Below-hero layouts, photographs, copy, categories and assignments remain unchanged. Removed competing below-fold project image priority. Other routes' reveal implementations remain outside this phase.

## Validation
Evidence directory: `.audit/phase02/` (ignored local artifacts).

- All requested sizes tested: 320×700, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, plus 844×390 landscape. No horizontal overflow, normal-load broken images, page errors or HTTP failures observed. See `report.json`.
- Real scroll to archive introduction captured for every size. Mobile menu open/close exercised in the responsive loop; desktop open-menu screenshot retained. No claim of real-device testing.
- Disabled JS, reduced motion and blocked hero request leave the title and reserved photo box visible; image failure does not mean the actual photo renders. These variants skip the opening. Selected Works remains a normal link without JavaScript. Existing menu requires JavaScript.
- Keyboard, wheel and route navigation tested; decorative nodes gone after interruption. Reload has no decorative nodes. Production Back/Forward verified with URL waits: home → work → back home → forward work. Returning homepage has zero decorative nodes. See `interactions.json` and `production.json`.
- Historical initial-load 404 did not recur; no resource URL can be assigned. Not declared fixed.
- TypeScript passed. Production build passed with existing MongoDB DNS fallback warnings.
- Removed unsupported Biome `linter.preset`. Full lint now runs and reports existing repository findings (23 errors / 232 warnings at first run). Focused lint on the five touched TS/TSX files passes after removing an unsupported tag-container aria-label and replacing index keys in the touched homepage component. No repository-wide formatting or unrelated fixes.

## Performance — measured separately from targets
Local production server, Brave, fresh contexts with cache disabled, 390×844, 2.5s observation after navigation. Single runs; not statistical field p75. Optimizer/server caches may already be warm.

| Conditions | LCP | CLS |
|---|---:|---:|
| Local, no throttling | 196ms | 0 |
| 4× CPU, 150ms latency, 200,000 bytes/s download | 704ms | 0.000376 |

Hero response transfer reported 8,578 bytes in these runs. Targets remain LCP ≤2.5s and CLS ≤0.1. INP not measured. Longer sessions, remote hosting and actual mobile devices need later validation. The screenshot recording is separate from performance runs.

## Evidence and preview
Run `npm run dev`, then visit `http://localhost:3000`. Production verification server was started at `http://localhost:3002`. Use a new browser session for a fresh opening; a refresh deliberately skips it. The opening may correctly skip on a cold image request. Local prototype Replay buttons provide reliable visual comparison without changing production eligibility.

- Before: `before-390.png`, `before-1440.png`, and scrolled `before-*-archive-intro.png` / `before-*-project-entry.png`.
- After: `after-{width}.png`; transition: `transition-{width}.png`.
- Timed frames: `opening-{100,250,400,700}.png` (waits are cumulative, not absolute timestamps).
- Recording: `opening-recording.webp`, a 14-frame animated browser screenshot sequence at about 6fps, about 2.3 seconds. Captured timing in `production.json`; this is not a smooth 60fps video.
- Checks: `tsc.log`, `build.log`, `lint.log`, `changed-lint.log`, `before.json`, `report.json`, `interactions.json`, `production.json`.

## Files changed
`components/hero/Hero.tsx`, `Opening.tsx`, `hero.css`; `components/archive/ArchiveIntro.tsx`, `PhotoArchive.tsx`, `archive-intro.css`; `components/navigation/navigation.css`; `app/layout.tsx`; `biome.json`; this report. Old hero-scroll and smooth-scroll modules remain unused rather than being broadly removed.

Remaining: visual approval of the opening's restrained architectural motion; permanent hero/catalogue verification; inherited repository lint findings and other-route motion accessibility; wider real-device/field performance tests. This phase does not resolve the journal, project or trail metadata issues.
