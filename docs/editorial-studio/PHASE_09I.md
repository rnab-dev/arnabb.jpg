# Phase 09I — Unified Publishing & Preview

Continues from `a0b26d3`. Public compositions, legacy exhibitions and existing content are preserved. No live records, assets or migrations were changed during implementation or tests.

## Workspace

- `/admin/publishing` presents actual status counts for photographs, homepage, series, trails and journal. Search is escaped and bounded; individual collections show 20 records per page. The combined view shows five per collection plus the homepage on page one, with explicitly labelled independent collection windows.
- Unpublished revision and dependency filters apply to the loaded page. “Check this page” checks at most 21 records. Dependency checks are advisory; publication repeats authoritative validation under coordination. Unavailable data is distinguished from empty results.
- Existing editors remain the source of editing operations. Publication and draft discard require confirmation. Draft discard copies only a validated current published snapshot into the draft using revision compare-and-set; it does not invent historical rollback. Existing trails with reverse-linked photographs retain their sequence when adapted.
- Optional `publishedRevision` markers are recorded on future publication only. Old records display an unknown published revision rather than invented history. Unpublished changes are compared with current live snapshots; photographs retain their existing immediate metadata workflow, without fictitious separate draft revisions.
- `/admin/metadata` offers read-only, paginated review of missing fields, optional alt/location/category information, potential duplicate filenames/URLs and category spelling variants. No automatic corrections occur. Dependency review links to Publishing; detailed reference inspection remains in existing media editors.

## Coordination and its limits

**Cross-document races are partially mitigated, not integration-proven resolved.** Studio publication, unpublication and photo status/metadata mutations now enter one shared transaction protocol. A singleton `PublicationGate` document is written **before** dependency reads. Conflicting participating mutations therefore contend on a write, rather than relying on snapshot reads to prevent write skew. Existing revision predicates remain in place. Nested operations reuse the transaction; returned application errors abort it, including earlier writes.

Mongoose transaction AsyncLocalStorage attaches the same session to model operations. Dependency reads within transactions run sequentially. Transactions request snapshot reads, majority writes, a 20-second transaction timeout and a five-second commit timeout. Reference inspection fails closed above its 1,000-record safety ceiling; editable reverse-linked legacy trail adaptation fails above 500 rather than truncating content. No Cloudinary calls run inside these transactions.

The coordination model disables automatic collection/index creation on import. The first authorized mutation attempts a normal transactional singleton upsert. No setup write was executed here. A deployment that disallows transactional implicit collection creation, lacks transaction support, or cannot authorize the guard write fails closed; founder-approved provisioning/infrastructure work is required before retrying. Read-only server capability diagnostics are informational and do not prove correct transaction operation.

Draft-only saves and new draft uploads remain outside this guard. They cannot change live eligibility; same-document publication conflicts retain CAS/write-conflict protection. Three historical direct-write scripts (`publish-trail-story.ts`, `publish-journal-story.ts`, `migrate-photos.ts`) now refuse before connecting to database or storage. An approved migration must use a separately reviewed procedure. Permanent deletion and replacement remain disabled.

Remaining races: Atlas console edits, external scripts/services or future writers that omit the guard can still race Studio validation and invalidate dependencies. All such writers must be restricted or enrolled. External asset removal is outside the database protocol. Real concurrent Atlas operations, session behavior across actual writes, retries and first-use guard provisioning still require isolated Mongo integration verification. No global atomicity claim is made.

Photo editors submit an `updatedAt` conflict token and refresh it after saves. The publishing desk requires a usable token. Older callers without a token retain backward-compatible metadata behavior and can overwrite stale metadata; coordination alone does not provide a user-level revision token for those clients.

Cache invalidations are deduplicated per transaction attempt and emitted after commit. Aborted attempts emit none. All refresh callbacks are attempted if one fails; the returned message explicitly reports committed content and offers authenticated “Refresh public views”. Other uncertain failures instruct the editor to reload before retrying.

## Protected previews

Homepage, series, trail/journal and photograph previews reuse the actual public renderers behind server authentication. They explicitly use dynamic rendering, zero revalidation and noindex metadata. One shared frame offers 1440px and 390px viewports. Photograph previews read the current record without changing publication state; they have no invented saved-draft history. Existing editor preview controls use the same frame.

Source contracts and unauthorized loader access are tested. Authenticated HTTP cache headers, intermediary/CDN behavior, browser screenshots and visual editor workflows were not verified because no safe authenticated browser session was available. Verify these before deployment, including the photograph preview's shared chrome. Restart an existing development server to load updated optional model fields.

## Verification

- Clean TypeScript (`tsc --noEmit --incremental false`): passed. An initial incremental check reported an outdated action signature; the clean check passes against current files.
- Focused lint: no errors; existing warnings in touched legacy files remain. New files are checked separately.
- All seven safety suites: **54 tests passed**. These cover publication visibility, legacy ownership, dependency rejection, draft isolation, stale revision predicates, authentication, safe Markdown, reference inspection, readiness, cache behavior, failure states and editor adapters.
- New tests include a synthetic optimistic write-conflict/retry simulation, fail-closed guard failure, application-error aborts, cache flushing, installed Mongoose session propagation without executing a query, preview source contracts, unauthorized operations and quarantined legacy scripts.
- Tests use isolated fixtures and mocked boundaries. **No actual Mongo transaction, live authenticated browser workflow, live Atlas write, asset mutation, production build, push or deployment was performed.** The sandbox's macOS keychain runtime failure required verification commands to run with approved sandbox escalation.

Before production use, verify the guarded protocol with disposable Mongo fixtures, first-use provisioning, concurrent publish/unpublish attempts, authenticated previews and cache response headers. Keep all nonparticipating writers restricted until that verification is complete.
