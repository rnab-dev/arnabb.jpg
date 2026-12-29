# Editorial Studio: incremental implementation plan

Phase 09A ends with this source audit. Implementation and migrations require founder approval. Complete each stage with focused tests, desktop/mobile editor checks, public visibility checks, and a local checkpoint; do not merge several data migrations into one release.

| Order | Slice | Functional acceptance criteria |
| --- | --- | --- |
| 1 | Safety foundation | Runtime validation covers every admin mutation; status and IDs cannot be forged. DB unavailable and empty are distinct. Published queries cannot return a draft, archived or deleted managed record through a static fallback. Legacy series policy is explicit and tested. Bulk unpublish/delete reports dependencies; no forced dangling references. |
| 2 | Media and reference graph | Bounded library search/filter/sort and pagination work with large collections. Individual and batch uploads show progress, recover from partial failure and identify orphan cleanup. A photo can appear in multiple collections. Reference report includes story blocks, inline journal images and homepage slots. Asset deletion occurs only when no live reference remains and errors are retryable. |
| 3 | Shared publishing and preview | Draft save does not publish. Publishing validates required media and status; errors identify the exact item/placement. Admin-only preview uses public components and draft data without exposing a public draft URL. Every affected route is revalidated; old slugs follow an approved redirect policy. Activity records identify real changes. |
| 4 | Homepage curator and series builder | Founder can choose/reorder hero and featured media and supported sections while preserving current homepage layout. Series cover, ordered sequence, captions and existing story-block layouts can be edited; visual ordering is keyboard-accessible as well as draggable. Preview matches published composition. |
| 5 | Trails and Journal | Trail cover, chronological chapters, diary, practical information and reusable photos edit cleanly. Journal Markdown preview matches public renderer, inline image references resolve through published/draft rules, and related content is validated before publishing. Existing entries and flat trails remain readable. |
| 6 | Metadata, Overview and Settings | Duplicate categories/tags and missing metadata are reported without automatic corrections. Founder can approve edits. Overview distinguishes DB outage from zero content and offers working shortcuts. Verified contact/social information can be edited; secure account controls protect the last admin. |

## Gates and checks

- **Before writes:** read-only Atlas inventory, backup plan, slug/asset/reference collision report, and founder review of migration mapping. Atlas was not contacted in Phase 09A.
- **Every slice:** server-action authorization and malformed-input tests; published/draft/archived visibility tests; missing references; empty DB and outage behavior; keyboard and mobile use; TypeScript, focused lint and production build where code changes warrant them.
- **Migration gate:** dry-run counts and ordered-photo parity, idempotent replay, backup/rollback instructions, and comparison of representative public pages before/after. No inferred metadata or automatic title/category/series changes.
- **Publishing gate:** test draft media inside a published series/trail/journal/homepage; unpublish a referenced photo; delete a shared asset; change a slug; fail a Cloudinary destroy; fail DB mid-operation; refresh every impacted public route. All must keep public content safe and recoverable.

## Blockers and decisions needed

1. Atlas access for a **read-only** inventory. Connectivity and live workflows remain unverified; do not treat source inspection as end-to-end proof.
2. Founder decision on legacy static series: retain as curated legacy entries, migrate selected entries, or retire individually. This must precede strict fallback changes that affect public work pages.
3. Founder-approved homepage controls and any metadata corrections; the existing hard-coded photo choices can seed a *draft proposal*, not silently become new records.
4. Confirm hosting support for MongoDB transactions and a reliable retry mechanism for Cloudinary cleanup before multi-record migrations.

No feature implementation, database operation, dependency installation, push or deployment is part of Phase 09A.
