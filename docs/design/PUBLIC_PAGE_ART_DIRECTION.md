# Public page art direction
All compositions are proposed. File identifiers refer to actual local photographs; public captions require editorial reconciliation. The site should alternate exhibition, index and reading modes without repeating a card template.

## Homepage, from arrival to footer
```
DESKTOP (12 columns)                 PHONE (4 columns)
brand                         Menu   brand       Menu
[title c2–5] [2494 portrait c7–11]    title / Work link
[intro/link] [caption]                2494 intact / caption
          calm interval              intro
[2227 c1–4] [2218 c6–12]             2227 then 2218
      Observations / project link    project link
[3355 c3–6] [3361 c7–9]              birds, sequential
        looking outward              short transition
[2055 landscape c2–11]              clouds / no overlay
[Delhi image c1–5] [story c7–11]     Delhi feature
[Journal title / small cover]       Journal
footer contents / contact           footer contents
```

1. Arrival / threshold: 2494, Playfair title, black room, natural portrait. Frame motion described in storyboard. Desktop image max-height about 72svh with width governed by ratio; mobile full-width portrait below title. No crop and no scroll pin.
2. Selected work / architecture: 2227 portrait and 2218 landscape, ivory ground. Desktop unequal duo with caption alignment, 12-column grid and 24px gutter. One section heading and real Observations project link. Phone sequential figures, natural ratios and 24px caption gaps; no offset margin hacks. Native scroll, optional border cue only.
3. Quiet observation: 3355/3361 birds diptych. Desktop 4+3 columns with surrounding air; phone one after another with shared section context. No fabricated essay. Small sans description only if approved. Still images, no parallax. This is the quieter beat after architecture.
4. Open sky: 2055, natural 4:3-ish landscape, ten columns desktop; edge-to-margin on phone. The colour is the transition, not a CSS gradient. No text on clouds, no panoramic crop. Static visual pause followed by a short archive link.
5. Place / Delhi: use 2216 as existing trail lead, intact portrait alongside actual trail excerpt. Feature only after sequence membership is reconciled. Desktop five-column image and five-column reading block; phone title, image, short excerpt, explicit trail link. Do not list unpublished destinations or imply a complete travel chronology.
6. Reading / Journal: The Geometry of Silence as a typographic invitation, with a small honest preview of its current 2256 cover only if the editorial mismatch is resolved. Otherwise omit homepage promotion until approved; do not silently swap cover. Desktop title-first horizontal editorial row, phone stacked text. No carousel.
7. Footer: ivory, compact rule and contents, confirmed contact link, existing identity. Two link groups on phone, generous touch spacing; no fabricated client names or statistics. No entrance animation.

## Routes
| Route | Desktop composition | Mobile composition | Connections / motion |
|---|---|---|---|
| Work | Three editorial rows, generous titles, different intact preview proportions; no category claims until checked | Title then full preview and short description per project | Entire title is anchor; border hover, contextual next project |
| Project detail | Opening portrait beside short introduction; existing story-block types become paced duos, full landscapes and small captions | Linear reading order, source ratios, no giant spacer blocks | Work breadcrumb, image-detail links and next project; static images |
| Archive | Four-column aligned contact sheet, natural images contained within consistent cells; visible filter labels | Two columns at 390/430, one at narrow widths when labels would collide | Query-string filters, result count derived from data, restore scroll on Back; no infinite scroll requirement |
| Photograph | Black viewing room, contain image within viewport; caption and metadata below | Full image first, information below; never hide prev/next under gesture-only UI | Previous/next within entry collection; return to originating project/trail/archive, preserve context |
| Trails | One genuine published Delhi feature, large image beside contents; no empty destinations | Name, image, excerpt, explicit open link | Trail → photos → journal; no fictional map route |
| Trail detail | Place title and introduction; group verified ordered photos into small chapters; practical notes after photography | Natural image sequence, short text between groups, collapsible practical notes using semantic details | Chapter anchors, related article and trail index; native scroll |
| Journal | Lead article typographic spread, cover beside excerpt; future entries as compact list | Title/excerpt/image with no empty reserved columns for drafts | Article link and trail relation; preserve actual date |
| Journal article | 62ch reading column with side captions; occasional image breaks outside measure | 17px body, generous leading, image breaks in reading order | Journal breadcrumb, related photos and Delhi only when accurate; no text reveal |
| About | Existing verified biography beside 2494, then modest photographic statement | Biography before image; avoid huge stacked manifesto | Link to work and contact; no invented timeline or accomplishments |
| Information | Plain-language index of existing confirmed practice, availability and usage information; 2055 as optional small visual pause | Short sections and inline anchors | Contact CTA; remove unresolved placeholder copy only after approved facts |
| Contact | Compact invitation, confirmed email, no giant empty yellow screen | Email wraps safely, minimum 44px target and copyable text | mailto link and home/work navigation; no fake form or coming-soon social link |

## Shared mobile rules
Test 375×812, 390×844, 430×932 plus 320px width and short landscape. Use native scroll, persistent readable captions, no hover dependence. Menu bounds max-height:100dvh with internal overflow and safe-area padding. Ordinary document flow in landscape; no forced portrait orientation. Modal close and primary actions must be reachable without precision taps. Browser Back restores archive filters and context. Do not swallow horizontal browser navigation gestures. At 200% zoom headings reflow and controls remain visible. Reduced motion yields the same composition without choreography.
