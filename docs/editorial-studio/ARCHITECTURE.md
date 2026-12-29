# Editorial Studio: target architecture

## Editing model and navigation

The Studio should use the existing restrained visual language with a persistent desktop section navigation and compact mobile navigation. Sections: Overview, Media, Homepage, Selected Works, Trails, Journal, Metadata, Publishing, Settings. Counts and warnings should link to filtered work queues. Preserve large photo previews and useful keyboard controls; keep save, preview and publish actions visible without crowding the canvas.

An editor follows **draft → validate → preview → publish**. Saving a draft permits incomplete content. Publishing validates every referenced item and presents actionable errors. Preview reads the draft through an admin-only data loader and the same rendering components/layout rules used publicly; it cannot be a separate approximation. Unpublish and archive show affected routes/collections before confirmation. List pages use server pagination and bounded filters, with selection across pages handled explicitly.

## Data boundaries

- All mutations remain authenticated server actions or protected routes. Each action parses a versioned payload with runtime validation, authorizes the operation, checks referenced IDs and state, performs the write, then invalidates affected public/admin paths. Do not trust client types, picker filters or hidden inputs.
- Public loaders return published records only and expose an explicit `{available, items}` or error state. An empty successful query is empty. A DB outage is an unavailable state, never an implicit static fallback. Keep legacy static series behind an explicit, immutable registry until migrated; an unpublished managed slug must take precedence over its legacy twin. Define collision and retirement rules before launch.
- One reference resolver enumerates every use of a photo: project cover/primary/secondary/sequence/story blocks, trail cover/chapters/sequence, journal cover/related/inline media, homepage placements. Publication and deletion call this resolver. Public rendering also filters any referenced media to published status as a final guard.
- Use a centralized publication service for state transitions, dependency checks, audit events and affected-route calculation. Keep draft save separate from publish. A changed photo can affect `/`, `/archive`, `/photo/[slug]`, `/work` and details, `/trails` and details, `/journal` and details; derive actual impacted paths from references. Slug changes need an alias/redirect policy and old/new path invalidation.
- DB transactions should cover multi-record relationship changes where supported. Cloudinary cannot join a DB transaction: use pending asset/cleanup state and an idempotent retry worker or explicit maintenance task. Never destroy an asset with live references. A failed record save after upload must queue or perform safe orphan cleanup.

## Data model changes, with reason

| Change | Reason and compatibility |
| --- | --- |
| Explicit ordered photo placements `{photoId, order, caption?, role?}` in projects/trails/homepage | Current `Project.primary/secondaries`, `Trail.photoIds` and hard-coded homepage composition cannot express all editorial placements. Preserve legacy fields as read fallbacks during migration; write through a single canonical placement model afterward. |
| Validated, discriminated story blocks with photo **IDs** and editorial text | `Project.storyBlocks: Mixed` accepts arbitrary snapshots. Keep a tolerant legacy reader and convert known block shapes after inventory; flag unknown shapes for manual review. Preserve current public layouts. |
| Optional cover IDs for series/trails and versioned trail chapters | Current series primary and first/featured trail photo implicitly act as covers; chapters require chronological grouping without losing existing flat sequence. Keep flat sequence readable until curated. |
| Canonical media asset ID/public ID, upload state and reference ownership | `Photo.projectId/trailId` are single reverse fields and cannot support reuse. Derive reverse references from placements; do not use these fields as authority. Track whether a Cloudinary asset is shared before deletion. |
| Homepage configuration document with draft/published revisions | Current `app/page.tsx` selects photographs by filename. Store curated IDs and supported section settings while retaining the existing composition and a safe initial configuration derived from the current page. |
| Publication revision, audit event and slug alias records | Enable accurate preview, change history, safe state transitions and stable shared URLs. `updatedAt` is not an editorial activity log. Record actor and timestamp without copying credentials. |
| Controlled metadata vocabulary plus normalization key | Preserve original photographer wording while identifying case-only category/tag duplicates; corrections remain founder-approved. Do not silently rewrite historic records. |
| Verified site settings and account controls | Store only approved contact/social/editorial values. Account operations require re-authentication and protection against disabling the last active administrator. No invented details. |

Avoid unnecessary denormalization: references are resolved from canonical placements. Index status/slug, media lookup, placement owner/order and audit time. Add indexes only after checking existing data and query plans. Do not assume the current database supports transactions until verified.

## Migration and rollout

1. Inventory existing records **read-only** when Atlas is available. Export counts, slug collisions, asset duplicates, invalid dimensions, unknown story blocks, and missing references to a local report without credentials. Obtain a backup and founder review before any write migration.
2. Add backward-compatible optional fields/read adapters. Test public output against known legacy records. Preserve static projects explicitly until each is curated and approved in Studio; avoid automatically importing, publishing or deleting them.
3. Introduce canonical placements and asset ownership with idempotent, dry-run-capable migration scripts. Migrate in batches, verify counts/order/reference parity, then switch writes to the new format. Rollback remains possible while old fields are retained.
4. Move publication and public loaders to strict visibility rules. Add preview via the shared renderer, route invalidation and slug aliases. Roll out only after testing draft leakage, deletion, outage and empty-collection cases.
5. Retire legacy fields/static fallback only after founder approval and proven content parity. Keep an audit trail of editorial corrections.

## Security and operational rules

Maintain admin authentication on every action/route. Add login throttling, bounded queries, upload content verification and limits, structured validation, safe Markdown/URL handling, CSRF/session protections appropriate to the existing framework, and clear error states without leaking secrets. Confirm Next.js 16 conventions in its installed docs before implementation. Public content must fail closed when publication state is unknown. Provide explicit retry/reconciliation for failed Cloudinary cleanup and surface unresolved assets in Overview rather than hiding them.
