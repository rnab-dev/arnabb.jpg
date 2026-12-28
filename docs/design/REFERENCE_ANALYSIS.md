# Reference analysis and verification record

Observed 28 December 2026 in real headless Brave via Playwright, using isolated browser contexts. Local screenshots and inspection scripts: `.audit/phase01/`. No reference assets or code were incorporated into the design board.

## Wildy Riftian — primary
Source: https://www.wildyriftian.com/ and https://www.wildyriftian.com/works-all

Visited at 1440×900 and 390×900, waited after initial rendering, scrolled 750px, opened mobile Menu and followed desktop Works navigation. Captures: `wildy-{width}.png`, `wildy-{width}-scroll.png`, `wildy-menu.png`, `wildy-works.png`. A hover-position screenshot was also captured, but the attempted selector was not reliable enough to establish a particular hover effect.

The current first viewport uses a large reflective keyring object on black, small monospace navigation and sparse peripheral labels. Its tags visibly represent disciplines. At the early capture the subtitle was still scrambling; later body text had settled. The object gives the portfolio one memorable visual metaphor. This is a multidisciplinary design portfolio, not a pure photography portfolio.

Desktop navigation occupies four widely spaced positions across the top. On mobile it becomes a brand and Menu pair; peripheral captions move above the object. The object stays dominant rather than becoming a tiny desktop replica. Scrolling reached a yellow, dotted-rule editorial panel with a large serif heading and smaller mono text. A small image of the same tag object connects that panel to the opening. This continuity, more than any isolated effect, makes the design coherent.

Works navigation reached a bright white index, with large serif category headings, a left filter column and a three-column image grid. The transition between black arrival, yellow identity panel and white index establishes distinct modes. Mobile Menu opens a yellow panel with very large serif destinations and dotted separators. The captured frame has clipped lower labels; this may be an intermediate animation state and is not sufficient evidence of a persistent defect.

Takeaways for TRAILS OF LIGHT: choose one photograph-derived opening gesture; give metadata a precise secondary role; use colour changes to distinguish viewing from browsing; compose phone identity independently. Do not reproduce its keyring, scramble text, bright yellow panels, dotted grid or exact navigation geometry. A photography collection needs calmer imagery and less competing illustration.

Limits: no frame-by-frame opening recording, measured easing, cold-network performance trace, detailed project walkthrough or verified source-level masking mechanism. The visible changes establish sequencing, not implementation technique. Perceived startup included ongoing text animation at 1.8s; that is not a measured load time. Do not treat these snapshots as proof of accessibility, smoothness or performance. Exact motion timing, hover mechanics and full project transitions remain unverified.

## Magnum Photos — photography and editorial hierarchy
Source: https://www.magnumphotos.com/

Visited at desktop and mobile sizes and scrolled. A broad photograph dominates the desktop opening beneath a horizontal navigation bar. Mobile uses a compact brand/menu bar and a wide image. Its content hierarchy distinguishes story category, title and photographer rather than turning every image into a decorative tile. Lesson: preserve authorship and story context while allowing the image to establish atmosphere. TRAILS OF LIGHT can use concise editorial context on Journal and Trails, with explicit next destinations.

Cookie consent covered substantial mobile space and washed over the desktop image in the captured state; consent was not dismissed. Therefore this was a limited study of the visible opening and rendered content, not a claim about the entire unobstructed experience. Do not import its commercial navigation density.

## IGNANT — independent editorial composition
Source: https://www.ignant.com/

Desktop visit and screenshot `ignant.png`. A centred masthead sits above a narrow category row. A large two-part lead spread gives an architectural image and serif headline separate, nearly equal territories. Small taxonomy and a contained reading link establish a clear reading hierarchy. Lesson: the photograph and words can have equal authority without overlap; apply this to article invitations, not every route. The neutral background and simple geometry let the image supply colour. Mobile behaviour and article transitions were not inspected and are not inferred.

## Aperture — access limitation
Source: https://aperture.org/

Both desktop and mobile navigation attempts timed out after 25 seconds before DOMContentLoaded. No visual claims are made. Replaced with IGNANT for the additional editorial study.

## Verification of local deliverables
- All 18 local photographs visually reviewed using orientation-correct previews; source dimensions retained in `assets.json`.
- All major public routes reviewed in desktop/mobile baseline overview sheets. These are comparisons of existing captures, not a rerun of the recovery audit.
- Static direction board opened in Brave at 375, 390, 430 and 1440px: no horizontal overflow; no broken images. Desktop and 390px screenshots visually inspected. Board uses native original assets and fallback fonts; not a production performance test.
- Existing local homepage opened successfully; no HTTP >=400 response observed. Historical initial-load 404 remains unassigned, not declared fixed.
- `npx tsc --noEmit`: passed after sandbox retry.
- `npm run build`: passed after sandbox retry; logs show MongoDB DNS failure and static fallback use. No database changes made.
- `npm run lint`: blocked before source linting by existing `biome.json` unknown `linter.preset` key. Tooling checkpoint preserves that pre-existing configuration; no clean lint claim.
- Full live route smoke tests and animated redesign tests were not run: no production redesign exists in this phase. Required future verification is specified per roadmap phase.

Local logs: `.audit/phase01/{tsc,lint,build}.log`, `verification.json`, `references.json`, `followup.json`. Audit artifacts are ignored by Git and remain local; design Markdown and board are in `docs/design/`.
