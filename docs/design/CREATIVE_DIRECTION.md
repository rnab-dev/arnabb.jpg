# TRAILS OF LIGHT — Phase 01 creative direction

Status: design proposal, not implemented. Prepared 28 December 2026. Phase 00 checkpoint: `6c6b816`, branch `feat/editorial-experience-v2`. No deployment or data changes.

## Evidence and boundaries
Read AGENTS.md, CLAUDE.md, frontend standards, references, baseline report, static photo/project/trail/journal datasets and Cloudinary upload helper. Reviewed all 18 local photographs in an orientation-corrected contact sheet and all 12 public-route baseline compositions at desktop and mobile sizes. Review sheets and file dimensions are in `.audit/phase01/`. Baseline images are historical captures, not fresh runtime verification. Their blank regions do not alone prove content stays hidden after manual scrolling.

Cloudinary is allowed by next.config.mjs; the upload helper limits width to 2560. No concrete Cloudinary image URLs were found in tracked source search. No remote library inventory or database records were read. The static corpus is the basis of this proposal; production asset parity remains unverified.

## Photography before interface
The strongest visual language is sky against built form: red stone, pale blue, leafy green, deep architectural shade, with small human figures. The collection contains monuments, street observation, birds and clouds; it is not uniformly an archive of deserted thresholds.

| Files | Visual reading / proposed use | Crop discipline |
|---|---|---|
| 2494 | Dark arch around pale monument; strongest threshold/hero candidate | Preserve entire arch and lower silhouette; portrait, never a wide crop |
| 2227, 2226 | Red facade under turbulent sky; strong project lead and architectural study | Preserve roof edge and sky; portrait |
| 2218, 2225, 2321 | Broad architectural views; scene-setting spreads | Keep building perimeter; landscape |
| 2216, 2223 | Tree-framed architecture and formal garden axis | Keep foliage frame / central path; portrait |
| 3355, 3361 | Birds on wires against blue sky; intimate quiet pair | Keep wire continuity and birds; portrait |
| 2055 | Golden clouds; excellent tonal pause | Native landscape; stored 6048×8064 contradicts actual 3791×2843 |
| 2256, 2262 | Leafy storefront and flowers; human-scale counterpoint | Keep sign, doorway and flowers; portrait |
| 2154, 2270 | Tower rising into cloud, isolated monumental gate | Preserve vertical summit; 2270 is square |
| 2441 | Frontal pale monument and garden | Near-square portrait, avoid cutting foreground |
| 2590 | Illuminated religious architecture against deep blue | Preserve lights, no artificial saturation |
| 2740 | Yellow taxi and street activity | EXIF rotation 6; render orientation before calculating ratio |

Numbers are filename stems, not invented catalogue metadata. Visual monument recognition is not verified location metadata. Do not silently assign dates, places, lens data or journeys. Actual encoded dimensions: `.audit/phase01/assets.json`; preview: `.audit/phase01/contact-sheet.png`.

Proposed sequence: 2494 → 2227 → 2218 → 3355/3361 → 2055. This moves from enclosure through architecture into open sky. A separate street sequence could pair 2256, 2262 and 2740, but must not imply one location. Existing Delhi sequence includes 2441: verify geographical membership before featuring it. The journal's masonry and stone-lintel narrative does not match the visible shop cover. Both journal routes resolve the same cover helper: this is primarily editorial inconsistency, not evidence of two different cover sources.

## Existing experience: retain and repair
- Preserve: serif/mono identity, warm paper, photographic colour, understated rules, semantic route separation, project story-block variety and direct image URLs.
- Refine: hero title must occupy its own solid ground; caption widths and mobile menu alignment; avoid unrelated yellow tones. Retain usable footer links.
- Reimagine: homepage as a finite curated sequence; archive as an efficiently browsable index; trail detail as paced chapters. Current desktop trail baseline spans about 20,322px while much is blank.
- Remove in implementation: default hidden content, artificial viewport-height gaps, placeholder availability/contact copy and misleading photo associations. Do not replace them with invented biography.

Home, About, project, Archive, article and trail baseline captures contain extensive blank sections. Journal index and Trails index have comparatively readable pacing. Photo detail displays the shop clearly but pairs it with generic architectural text. Information shows clouds with architectural category text and unresolved placeholders. Contact uses a bright yellow that departs from the ochre identity. Work is easy to scan but categorises a taxi as nature/light and clouds as architectural details. Mobile retains large dead spaces; menu alignment needs a fresh open-menu check. CSS in `components/hero/hero.css` defaults several elements to opacity zero; journal components also animate from opacity zero. Investigate lifecycle and ScrollTrigger refresh rather than declaring one cause from stills. Initial homepage 404 has no URL in the baseline; attribution remains open.

## Three distinct directions
### A — The Threshold Room (recommended)
A photographic exhibition organised around looking through, then looking outward. Quiet, spatial, intimate. Playfair titles, restrained system-sans reading text, JetBrains captions. Ivory room, black opening, ochre only for selected states. Twelve-column asymmetry with portraits occupying five columns and a separate title occupying four. Homepage opens with the arch photograph, then expands into architecture, a birds diptych and a cloud pause. Full images are objects on the page, never backdrops for captions.

Opening: a fine frame travels from the photograph's edge into its final editorial border; title stays readable. Desktop uses spatial relationships and subtle frame motion; mobile presents title then intact portrait and a visible work link. Native scroll. Strength: distinctive identity rooted in this corpus, excellent image fidelity. Trade-off: less immediate inventory exposure; curation must be maintained.

### B — The Walking Edition
An independent photographic publication: warm, conversational, dense then quiet. Playfair masthead, generous sans-serif essays, mono datelines. Predominantly ivory and black, ochre chapter rules. Six-column modular spreads: headline across top, landscape beneath, two small reading columns alongside a portrait. Homepage leads with a verified story rather than an image exhibition, followed by work, field notes, and an image essay. Opening: a ruled margin extends and the lead spread settles by 12px; no splash screen. Mobile uses chapter headings, full images and short reading passages in a single column. Desktop hover underlines story titles; mobile has explicit read links. Strength: best Journal/Trails integration and easy maintenance. Trade-off: weak or unverified writing becomes highly visible; less immersive first impression.

### C — The Looking Index
A working photographic atlas: precise, exploratory, openly non-linear. JetBrains labels and navigation lead; Playfair appears only on selected image titles. Ivory matrix, black inspection view, ochre selection. Four-column contact sheet with deliberately varied cell occupation, stable reading order and uncropped thumbnails. Homepage is a curated selection index with a large selected image beside it, followed by thematic groups. Opening: an outline moves from one index cell to a full-image frame; no staged image downloads. Mobile becomes a two-column sheet with a dedicated photograph route, not a shrunken split screen. Keyboard selection and explicit buttons duplicate pointer exploration. Strength: discovery and growing archives. Trade-off: highest interaction complexity and weakest narrative if metadata remains inaccurate.

| Criterion (1–5, editorial judgement) | A | B | C |
|---|---:|---:|---:|
| Originality | 5 | 4 | 4 |
| Craft potential | 5 | 5 | 4 |
| Fit to actual photographs | 5 | 4 | 4 |
| Desktop | 5 | 5 | 5 |
| Mobile | 5 | 5 | 4 |
| Performance | 4 | 5 | 3 |
| Maintainability | 4 | 5 | 3 |

Recommend A because intact portraits and architectural framing are the collection's strongest visual assets. Use B's reading discipline on Journal, not its homepage layout. C remains a separate alternative, not a bundle of effects to add to A.

## Decision requests for Phase 02
Approve the direction and hero shortlist; confirm whether the current article should be revised or receive a different verified cover; reconcile project categories and Delhi membership; confirm public contact/availability copy. Metadata corrections require separate editorial approval and are not performed here. Reference findings are recorded in REFERENCE_ANALYSIS.md. Comparison board: `boards.html` (local-only proposal).
