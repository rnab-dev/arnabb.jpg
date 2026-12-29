# Phase 09F — Homepage Curator

A single `Homepage` record (`_id: homepage`) stores a schema-versioned draft, published snapshot, previous published snapshot and monotonically increasing editorial revision. Configuration contains only existing slots: three hero photo slugs and the opening choice, up to three Looking photos, three series, two trails, two journal entries, closing photo and existing introduction/personal note/closing text. Slugs reference existing published records; no photograph metadata is copied. Published slugs are already fixed by the existing actions.

No record is created on read. With no published configuration, the exact intentional filename/position selection behavior remains, using only eligible database content and the explicit legacy exhibitions. A read failure is an unavailable state rather than an absent configuration. No static photograph fallback was restored.

## Studio and preview

`/admin/homepage` provides separated editorial sections, published media picker, photo previews, hero/featured drag ordering, keyboard move buttons, removal, default opening choice and ordered collection choices. Missing or unpublished saved references are labelled. Dirty edits warn before link navigation/unload; save/preview/publish states are explicit. Browser history navigation without a link click is not intercepted.

Saving creates or updates only the draft. Every save and publish uses a revision precondition; the first save uses the singleton ID uniqueness constraint. Publication validates the full shape and current dependencies, then atomically updates published + previous published and increments revision in one document. Older clients must reload on conflict. Previous publication is retained for a future recovery control; no automatic restore operation is exposed.

The protected `/admin/homepage-preview?revision=…` authenticates server-side, requires the current saved revision, validates dependencies and renders the actual extracted `components/home/Homepage.tsx` with the real navigation/footer. The curator embeds it at 1440px or 390px. Preview exposes no public draft loader and uses request-time rendering. Draft configurations are restricted to published media/collections for preview; unpublished photographic content is not exposed. The existing hero, animation, layouts and responsive CSS are reused.

## Reference integrity and limits

Shared inspection includes direct draft, published and previous homepage photo references. Existing field-role inspection covers indirect series/trail/journal uses. Published homepage photo slots block photo unpublishing; selected collections block unpublication, deletion or slug changes through existing actions. Permanent media deletion remains disabled. Legacy slug ownership remains unresolved as previously documented.

Dependency validation is read-before-write across multiple records, as in existing publication actions. Concurrent dependency unpublishing and homepage publication are **not transactionally serialized**. Revision checks serialize homepage edits, but do not lock referenced records. A race or out-of-band DB change may invalidate a published snapshot; public rendering then fails closed with the existing unavailable state. Coordinated transactions/reference locks across all content mutations require follow-up before claiming atomic cross-document dependency integrity. No live migration or seeding was performed.

## Verification

TypeScript and focused lint passed. All 26 isolated tests passed: 19 existing tests plus configuration bounds/duplicates, opening order, snapshot/reference isolation, mocked revision conflict, unauthorized save/publish/preview and missing/unpublished dependency validation. The mocked revision test checks the update predicate policy, not a live concurrent MongoDB transaction. Exact no-config composition and outage handling were reviewed in source; live behavior remains unverified.

Authenticated browser checks, desktop/mobile previews, and screenshots remain pending because no safe signed-in session was available. No live homepage content, Atlas records or Cloudinary assets were modified by verification. No dependencies, push or deployment.
