# Frontend implementation roadmap
Phase 01 stops at documentation and independent boards. Approval of direction is the next gate; no public production components have changed.

## Foundation before visual implementation
Reconcile source orientation/dimensions, image titles, project assignments, journal cover narrative and Delhi membership with the owner. Record proposed corrections without mutating records. Inspect current reveal lifecycle, menu focus/alignment and the unexplained first-load 404. Preserve checkpoint d70ca07 and tooling checkpoint 6c6b816. Read installed Next guides before coding; the installed Image API deprecates priority in favour of preload, and often recommends eager/fetchPriority. Do not blindly apply older framework recipes.

| Phase | Concrete scope | Browser acceptance and before/after evidence |
|---|---|---|
| 02 Opening | Static hero first; optional scoped frame island | Same-route before/after at 375/390/430 and 1440, timed frames, interrupt/reload/reduced-motion/slow decode/no-JS |
| 03 Homepage | Approved finite photograph sequence and source ratios | Scroll whole page at phone and desktop, compare all sections, verify every link and visible content with scripts blocked |
| 04 Navigation / transitions | Accessible modal, route focus and history | Keyboard-only open/close/Escape, focus return, Back/Forward, mobile safe-area captures, route switch mid-motion |
| 05 Work / projects | Approved associations, varied story blocks | Every project, natural aspect ratio check, image navigation, long title and narrow viewport screenshots |
| 06 Archive / photo | Query filters, intact viewing room, adjacent context | Filter/reset/empty state, Back restores position, keyboard gallery, missing-image test, phone and desktop screenshots |
| 07 Trails / Journal | Verified sequences, readable essays and contextual links | Full Delhi sequence and article scrolled, headings/anchors checked, cover consistency, mobile reading screenshots |
| 08 About / Information / Contact | Confirmed copy and compact compositions | Links, email wrapping, zoom, no placeholders, phone and desktop before/after |
| 09 Device refinement | Tablet, widescreen, short landscape, 320px | 768×1024 and 1920×1080 plus phones; overflow, safe area, browser zoom and real touch where available |
| 10 Performance / accessibility | Tune images/fonts/JS and semantics | Throttled production browser traces, keyboard/screen reader, contrast, reduced motion, no-JS, image failure |
| 11 Regression | Freeze art direction and compare all routes | Full route matrix, screenshots before/after with scroll activation, console/network log, history and interaction recording |

Each phase includes phone refinement before completion, not deferred to phase 09. Archive evidence under `.audit/phaseNN/{viewport}/{route}` with console/network report and commit reference. Review screenshots visually; an HTTP 200 does not establish visual success. Run tsc, lint and build per repository standards; document inherited failures rather than expanding scope into the admin system.

## Performance budgets — targets, not measurements
Core Web Vitals at field p75: LCP <=2.5s, INP <=200ms, CLS <=0.1. Lab verification uses production build, cold cache and documented mobile throttling; field validation requires subsequent real-user data.

Provisional transfer ceilings: hero <=220KB phone / 400KB desktop; first-viewport imagery <=450KB phone; fonts <=120KB total compressed; initial route JavaScript <=180KB gzip including framework where feasible, animation increment <=35KB gzip. Measure baseline bundles before committing these ceilings; investigate exceedance, never claim current compliance. No eager below-fold gallery. Reserve all image space using orientation-correct dimensions.

Use next/image responsive sizes matching actual column spans; validate candidates in browser network panel. Prioritise only the real LCP candidate, no competing preload across portrait/desktop variants. Reuse the same hero image during decorative animation. Lazy-load lower images. Evaluate Cloudinary delivery f_auto/q_auto and width variants without changing configuration in this phase; use a single deliberate optimisation path rather than repeated recompression. No client credentials or asset downloads from unrelated libraries.

Keep route content and metadata in Server Components, client islands for menu/filter/animation only. Load GSAP only where used, scope context and clean up; ScrollTrigger is optional, Lenis off by default. CSS for simple states. No expensive filters or permanent animation loops. Use existing next/font assets/subsets, stable fallbacks and minimal weights. Explicit dimensions and reserved caption space prevent layout shift.

Accessibility: one h1, logical headings, skip link, landmarks, descriptive factual alt text, captions without duplicated verbosity, keyboard-visible focus, modal name and focus management, 44px touch targets, 4.5:1 text contrast, no gesture-only controls. Content visible without JS; test low network, failed image and delayed hydration separately.

## Open risks
Metadata trust is the largest creative blocker. Cloudinary/live database parity is unknown. Baseline blank sections need interactive reproduction. Initial 404 remains unidentified. Reference access limitations and actual verification results are recorded separately. Direction approval does not imply permission to deploy, edit authentication or change Editorial Studio.
