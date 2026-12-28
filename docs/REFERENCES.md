# TRAILS OF LIGHT — Recovered Design References & Fallback Content Map

## 1. Design References

- **Primary Creative Reference:** https://www.wildyriftian.com/
  - Reference for editorial restraint, typographic confidence, spatial composition, negative space, and precise visual hierarchy.
  - Do **not** clone its layout, palette (no electric blue), or design system wholesale.
- **Repository Search Result (Phase 00):**
  - Only `AGENTS.md` and `CLAUDE.md` were present in the repository prior to Phase 00.
  - No previous design Markdown files, motion notes, or reference screenshots were found inside the repository.

## 2. Established Palette & Typography Tokens

Source of truth: `styles/tokens.css`, `styles/typography.css`, `app/layout.tsx`.

- Near-black: `#111111`
- Deep black: `#0B0B0B`
- Warm ivory: `#F1EFE8`
- Soft gray: `#D8D8D5`
- Editorial ochre: `#D2AF42`
- Display serif: `Playfair Display` (loaded via `next/font/google`)
- Metadata monospace: `JetBrains Mono` (loaded via `next/font/google`)

## 3. Fallback Content Map (While MongoDB Atlas Is Deferred)

MongoDB Atlas (`_mongodb._tcp.trailsoflight.yperwys.mongodb.net`) currently fails DNS resolution (`NXDOMAIN`). Cloudinary API ping passed (`status: "ok"`).

| Route | Fallback Data Source | Notes |
|---|---|---|
| `/` | `lib/data/projects.ts` (`PhotoArchive.tsx`) | Always reads static project data. |
| `/work` | `lib/data/queries.ts` → `lib/data/projects.ts` | Falls back when DB is unreachable. |
| `/work/[slug]` | `lib/data/queries.ts` → `lib/data/projects.ts` | Falls back when DB is unreachable. |
| `/archive` | `lib/data/queries.ts` → `lib/data/photos.ts` | 18 local published photos in `public/images/portfolio/`. |
| `/photo/[slug]` | `lib/data/queries.ts` → `lib/data/photos.ts` + static `projects` | `project` lookup currently reads static `projects` array directly. |
| `/trails` | `lib/data/queries.ts` → `lib/data/trails.ts` | Serves published `delhi` trail fallback. |
| `/trails/[slug]` | `lib/data/queries.ts` → `lib/data/trails.ts` + `lib/data/photos.ts` | Serves `delhi` trail and 11 ordered photos. |
| `/journal` | `lib/data/queries.ts` → `lib/data/journal.ts` | Serves published `the-geometry-of-silence` entry. |
| `/journal/[slug]` | `lib/data/queries.ts` → `lib/data/journal.ts` + `lib/data/photos.ts` | Serves full Markdown essay, cover photo, related photos, and `delhi` trail link. |
| `/about`, `/information`, `/contact` | Static client components | No DB dependency; `/information` uses `/images/portfolio/IMG_2055.jpg`. |
