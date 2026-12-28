# Design system — The Threshold Room
Proposal only. Preserve existing font families and palette; new families are unnecessary. System sans-serif provides comfortable long-form reading without another download.

| Role | Mobile / desktop size | Weight / line-height / tracking |
|---|---|---|
| Brand | 18 / 22px Playfair | 500 / 1.1 / -.02em |
| Hero | clamp(48px, 8vw, 112px) Playfair | 400 / 1.0 / -.035em |
| Page title | clamp(38px, 5vw, 76px) Playfair | 400 / 1.08 / -.025em |
| Section | 30 / 48px Playfair | 400 / 1.15 / -.02em |
| Body | 17 / 19px system sans | 400 / 1.65 / normal |
| Caption | 13 / 14px system sans | 400 / 1.45 / normal |
| Metadata | 12 / 12px JetBrains Mono | 400 / 1.5 / .04em |

Do not uppercase body copy. Limit reading measure to 62ch and avoid mono paragraphs. Use existing next/font pipeline, Latin subset and only needed weights; inspect installed font guide before implementation. Board uses local fallback fonts and is not a typography proof.

Colours: paper #F1EFE8, ink #111111, exhibition black #0B0B0B, secondary panel #D8D8D5, accent #D2AF42. Use ink on paper or paper on black for reading. Ochre carries selection and rules, not small text on ivory. No text directly across photographic highlights. Dividers 1px currentColor at restrained opacity; functional controls need independently verified contrast. Focus ring 2px ink on paper, ivory on black, offset 4px. Validate 4.5:1 text and 3:1 large text/control contrast before release.

Desktop: max content 1600px; 12 columns, 24px gutters, 48–80px exterior margins. Tablet: six columns, 24px margins. Phones: four columns, 16px margins at 375, 20px at 390/430; 12px gutters. Text may span all four; portraits generally span all four. Spacing steps: 4, 8, 12, 16, 24, 32, 48, 72, 104, 144px. Major sections 104–144px desktop, 56–80px mobile; spacing is content-driven, never multiple empty viewport heights.

Images use actual oriented dimensions by default. Standard editorial roles: natural portrait, natural landscape, square only for a genuinely square source. Thumbnail slots may contain rather than crop. Full-screen inspection means contain within available viewport, not fill-and-crop. No colour filters. Captions remain outside images. Store proposed focal-point decisions separately from source metadata until approved.

Navigation: persistent quiet header, brand home link and explicit Menu button. Desktop overlay is a two-column contents page; phone menu is a scrollable list with close button pinned to its own header. 44px targets, safe-area padding, active link indication, Escape close, focus trap while modal and focus restoration. Use ordinary anchors for routes. No hover-only destinations or custom cursor requirement.

Links: underlined in prose; navigation uses clear labels and active state. Buttons: rectangular, 44px minimum, 1px border; primary ink/paper inversion. Hover: underline or border change in 160ms. Press: colour change, no layout shift. Disabled controls explain unavailable action; never silently fail. Errors use plain text with retry where meaningful.

Loading: reserved image rectangle plus meaningful alt/caption, no fake progress. Route shell stays readable. Empty archive filters show clear reset action; empty unpublished collections are omitted from public navigation. Missing metadata is omitted, not filled with dashes implying records. Image failures retain caption and link context. No-JS content must remain visible and navigation functional.
