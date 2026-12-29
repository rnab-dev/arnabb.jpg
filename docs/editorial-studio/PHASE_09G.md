# Phase 09G — Visual Series Builder

The managed series editor now composes the seven existing layouts, using the actual public `StoryBlockRenderer` for visual blocks. It supports the existing primary/cover role, two supporting photos, block add/remove/drag ordering and keyboard move controls, paired/sequence photograph ordering, image-text editorial copy and all existing metadata/theme fields. The shared paginated Media Library supplies reusable references and publication-state indicators. Original dimensions and captions are read from the media records; no per-placement caption model or additional public layout was invented. The public supporting-sequence layout displays two photos, so the editor exposes that limit rather than silently discarding extra images.

The composer warns before link navigation and browser unload when dirty, disables editing while a save runs and reports conflicts/errors. Browser back/forward navigation is not globally intercepted. Incomplete drafts may be saved with a title/valid slug; full previews require a primary and complete photograph slots. Unsupported existing shapes are flagged for manual review, not automatically rewritten. Direct authenticated editor errors during an unavailable DB remain the existing Next error boundary behavior.

## Revision and publication model

Optional `editorialDraft`, `revision` and `previousPublished` fields extend the existing Project collection. Required composition/metadata schema checks apply to published records; title/slug remain required for drafts. No existing record is migrated or seeded. Old records adapt their current fields to a draft in memory and use revision zero (including absent-field compare-and-set compatibility).

Draft snapshots store versioned metadata and photo reference keys, not copied photo metadata. Saving updates only `editorialDraft` and revision. Live public title, description, photograph references, blocks and status remain unchanged. New series are draft-only. Explicit publication validates shape, reference existence and PUBLISHED status, then atomically updates the live fields and revision, retaining a prior published snapshot. Published blocks store current IDs/slugs and are resolved against eligible media by existing public queries. Published URLs and legacy-owned slugs cannot be changed. A stale save/publish/unpublish cannot overwrite a newer series revision. Unpublish checks published homepage usage. Series deletion is disabled in this editor; permanent media deletion and asset replacement stay disabled.

The existing recursive reference inspector discovers draft and previous snapshots as well as live fields. Published dependency guards continue to use live fields, so unpublished draft choices do not incorrectly block photo unpublication. Public paths are revalidated only on publication/unpublication (new draft creation also refreshes existing indexes). Homepage and photograph-to-series navigation remain included.

Revision checks serialize writes to a series document, not all referenced documents. Concurrent photo unpublication versus series publication retains the Phase 09F cross-document race limitation. Existing public photo eligibility filtering remains the final guard; coordinated transactional reference locking requires follow-up. No live concurrency/integration guarantee is claimed.

## Protected preview

`/admin/series-preview?id=…&revision=…` authenticates server-side, verifies the saved revision and resolves only that draft's referenced media. It reuses `ProjectDetailClient`, real navigation/footer and public CSS at desktop/mobile iframe widths. Unpublished photographs can be inspected only behind this authenticated boundary. The preview index explicitly includes its supplied draft media; public rendering defaults to published-only behavior. Preview does not publish or expose a public draft loader. Draft saving and previewing cannot change the live exhibition.

## Legacy series

Intentional static exhibitions retain the existing explicit legacy eligibility policy. Creation at a static slug is rejected; there is no automatic import or conversion. `LEGACY_SERIES_PROPOSAL.md` records source-derived photo/cover mappings, metadata and ownership review requirements, staged verification and rollback steps. Atlas IDs/current metadata conflicts remain unverified. Founder approval is required before any migration; missing records do not establish historic slug ownership.

## Verification and limits

TypeScript and focused lint passed without errors. All 34 isolated tests passed, including seven layout schemas, ordering/bounds, canonical adaptation and snapshot isolation, missing/unpublished dependencies, revision predicates, server authorization for preview/save/publish, draft reference inspection, legacy compatibility and draft/published schema requirements. MongoDB/Cloudinary boundaries are mocked; revision tests exercise predicate policy rather than real concurrent transactions.

No safe signed-in browser session was available. Authenticated desktop/mobile appearance, drag/focus behavior, real persistence, and actual preview parity still require founder review; screenshots remain pending. Restart the local dev server before review to reload the extended Mongoose schema. No existing live records, Atlas migrations, Cloudinary assets, public layouts, dependencies, push or deployment were changed by verification.
