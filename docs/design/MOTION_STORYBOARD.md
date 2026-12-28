# Motion storyboard — A frame becoming a room
Proposed, not an implemented or tested animation. The distinctive gesture comes from the arch photograph: the edge of a viewing frame becomes the page's editorial frame. No loading overlay, no music, no percentage counter.

## Concepts considered
1. Frame migration (selected): one light border traces the image perimeter and settles into the grid. Lightweight, tied to architectural edges.
2. Contact-sheet gathering: three existing photos gather into a single lead. Rejected for the default opening: extra decoding and distracting disappearing images.
3. Light slit: a moving mask reveals a photograph from a narrow vertical opening. Reserve for an optional prototype only: conceals the LCP candidate and can resemble a loader.

## Desktop storyboard
Final layout exists in server HTML from first paint: black ground, ivory title at columns 2–5, intact 2494 portrait at columns 7–11, small Work link below title. Title never covers photograph. Hero height is content-driven with a preferred minimum of 80svh, not a locked screen.

| Time | Frame and photograph | Typography / interaction |
|---|---|---|
| 0ms | Full photograph visible in final reserved box; optional decorative hairline aligned 12px outside it | Full brand title and navigation immediately available |
| 0–180ms | After image decode and motion eligibility, line appears at 30% opacity | No glyph splitting or accessibility-tree duplication |
| 180–620ms | Border edges translate inward 12px, meeting photograph perimeter; restrained ease-out | Small section rule extends beneath title, never covering it |
| 620–820ms | Line fades into the static border; no image resize or DOM relocation | Final composition already is the homepage |
| Any input | Finish decorative state immediately | Scroll, wheel, pointer, Tab, Escape and navigation always win |

Use transform on four thin decorative line elements; this is a frame illusion, not a mask over the real image. If a clipped duplicate is explored, mark it aria-hidden and never obscure the underlying image. Cubic-bezier(.22,1,.36,1); GSAP power3.out equivalent. No looping or pinned hero.

## Mobile choreography
Title first, image below, Work link visible without requiring a gesture. At 375/390/430 retain full portrait and allow ordinary scroll rather than forcing all content into one screen. One bottom frame line grows to width over 360ms, then settles by 500ms. No multi-image choreography, no title flight. Under 650px viewport height or landscape orientation use the static composition. Respect safe-area insets and browser chrome via svh for minimums, dvh only for modal bounds.

## Eligibility and failure behaviour
Run once per session on a fresh homepage entry only, if reduced motion is off and image decode is already complete. Session storage access must be guarded; a failure skips animation. Returning visitors, refresh/navigation restoration, direct internal routes, slow connections, save-data and undecoded images receive static final state. Do not wait to start the page. If user interacts before decode, skip permanently for that visit. A 1s cleanup deadline removes all decorative elements even if callbacks fail. Decorative layers use pointer-events:none. Reduced motion removes travel and reveals; state changes remain immediate.

## Site motion vocabulary
- CSS hover/focus: 120–180ms, underline/colour; touch has visible pressed state.
- Menu: 220ms opacity and <=8px movement of panel; focus management is independent of animation completion.
- Images: visible by default. Optional decorative edge reveal once on entry, 450ms; real photograph stays visible.
- ScrollTrigger: use only for selected desktop frame details, no scrubbed text reading or mandatory pinning. Prefer native scroll and IntersectionObserver for simple entry cues.
- Page transitions: native route change and immediate content; optional 160ms incoming decorative rule. No exit animation delaying navigation, back/forward or focus.
- Gallery: explicit previous/next anchors; optional 180ms image crossfade only after next image is decoded. Keyboard and touch buttons work without gestures.
- GSAP: narrow client island, gsap.context scoped to ref, matchMedia cleanup, kill timelines and triggers on unmount, remove listeners and inline transforms. Never set body opacity or persist hidden defaults.
- Lenis: installed but not required. Default native scrolling on all devices; any later desktop trial needs separate comparison and must opt out for reduced motion, keyboard scrolling and dialogs.

Acceptance: keyboard navigation during frame 1, route change mid-animation, decode failure, delayed JS, no JS, reduced motion, reload and browser Back all show complete content. Screenshot at 0/180/620/820ms plus screen recording in the implementation phase.
