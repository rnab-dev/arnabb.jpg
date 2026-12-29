# Phase 09H — Trail Builder and Journal Editor

Both editors now share the editorial revision service, revision controls, unsaved-change handling, dependency resolver and protected preview route. The compare-and-set predicate is the same helper used by Series. Saves update only a separate versioned `editorialDraft` and revision; published fields remain unchanged. Explicit publish validates current references and atomically replaces one document's live fields, retaining its previous published snapshot. Published slugs remain fixed. Unpublish checks homepage usage and, for trails, published related journal entries. Deletion stays disabled; no asset replacement or physical deletion was restored.

## Trail Builder

The workspace edits destination/location/country, optional journey dates and duration, explicit cover, introduction, diary, flat photograph sequence, optional ordered chapters, practical transportation/getting-around notes, photography notes and favourite places. Chapters support optional day/date, text, reusable photo placements, per-placement captions and alternative text, and drag plus keyboard ordering. Day-based storytelling is optional. Cover/placement references do not duplicate or change source photograph metadata.

Existing flat records and their repeated-photo ordering are preserved. Unversioned trails whose sequences were supplied through legacy Photo.trailId links are adapted read-only in the editor; no migration occurs on load. Optional chapters/date ranges/covers are rendered with the existing Trail presentation and photographic frame classes. The approved public styling is unchanged; new chapter content appears only after explicit publication.

## Journal Editor

The writing workspace preserves the Markdown body verbatim. A lightweight toolbar inserts the syntax supported by the existing renderer: headings, quotes, lists, bold, italic and safe links. Inline Media Library insertion produces standalone `![alternative text](photo:<MongoDB photo ID>)` blocks with optional italic caption lines. Existing image URL syntax remains supported and is not rewritten. Inline tokens, covers and related photos/trails all participate in validation/reference inspection. Tags and article dates remain author-controlled; no date is inferred.

The existing Markdown renderer resolves registered media by URL or stable ID, supplies contextual alt/caption overrides and continues escaping raw HTML and rejecting dangerous link schemes. It does not execute HTML, scripts or arbitrary embedded media. Its supported Markdown subset remains intentionally limited; this is not a CommonMark implementation or rich-text framework. Article-body preview uses this same renderer, while the full saved preview uses the actual public Journal component.

## Models, previews and compatibility

Trail and Journal receive optional `editorialDraft`, `revision` and `previousPublished` fields. Trail additionally receives optional `coverImage`, `chapters`, `journeyStart` and `journeyEnd`. Old live records retain their existing fields and are adapted in memory at revision zero. No destructive schema change, live migration or seed was performed. Restart the local development server before review to refresh cached Mongoose schemas.

`/admin/editorial-preview?kind=…&id=…&revision=…` authenticates server-side and requires the current saved revision. It uses actual Trail/Journal renderers, real navigation/footer and published related-content queries in desktop/mobile iframe widths. Preview can resolve draft media behind authentication; public queries still require published records. Optional missing media causes validation feedback. No public draft loader was introduced.

Public query changes resolve explicit covers and chapter media while retaining original flat-sequence behavior and published-only filtering. The shared recursive reference inspector discovers draft, live and previous snapshots; live dependency guards now include Trail covers/chapters and stable Journal inline tokens. Previously published photo and collection restrictions remain active. The legacy series migration proposal was not executed or changed.

## Verification and limits

TypeScript and focused lint passed without errors. All 43 isolated tests passed: the existing 34 plus chapter validation/order, inline reference integrity, actual server rendering of safe Markdown and contextual media, legacy adapters/timestamp preservation, publication dependencies, authorization, shared revision predicates and draft-only update isolation. External boundaries are mocked; no live content/assets were mutated. Predicate tests do not establish real concurrent MongoDB behavior.

Authenticated browser access was unavailable. Responsive layout, focus/drag interactions, actual Atlas persistence and full saved-preview parity remain unverified; no authenticated screenshots are claimed. The related-trail selector currently lists up to 200 published trails. A saved unavailable selection is retained and labelled rather than silently cleared. Link/unload protection is implemented, but browser back/forward navigation is not globally intercepted. Unsaved drafts/queues are not durable across reloads. No automatic recovery UI is exposed for the retained previous snapshot.

Revision checks serialize writes to one content document. Cross-document dependency changes are not transactionally locked; the Phase 09F/09G race limitation remains. Public media queries remain the final eligibility guard. No cross-document transactional guarantee is claimed. No dependencies, Cloudinary modifications, push or deployment.
