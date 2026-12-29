# Phase 09C — Media integrity foundation

Reference inspection now scans project, trail and journal documents in every publication state, including nested snapshots/story blocks, sequences, inline Markdown URLs, and any existing nested chapter fields. It also reports static exhibitions, known homepage filename/slug selections, featured status and legacy reverse pointers. The current schema has no journey chapters or configurable homepage record. Reverse pointers alone are never considered authoritative. The scan is intentionally conservative: a reference in an unrecognised nested field can block removal. It loads collections in memory; indexed canonical placements remain a follow-up for large libraries.

Collection create/update actions no longer overwrite or clear Photo.projectId/trailId when photographs are reused. Existing values remain readable for backward compatibility. Photo metadata updates preserve those pointers; collection arrays retain ordering and ownership. Existing collection-deletion cleanup only clears pointers to the deleted owner.

## Asset policy

Permanent deletion and in-place asset replacement are disabled. Authenticated delete requests validate the record ID, return actionable blocking references, and otherwise explain the infrastructure requirement. They never remove records or call Cloudinary destroy. The storage deletion helper also fails closed. Repeated requests and concurrent reference creation therefore cannot cause photograph loss or create deletion-pending records. Shared asset lookup is provided; all assets, including shared ones, receive the same no-destruction protection. No pending-deletion schema is introduced.

New photo persistence verifies the public ID within the application upload folder against Cloudinary's server API and compares the URL and dimensions, rejecting existing asset IDs. Uploads accept nonempty JPEG/PNG/WebP files up to 15 MB, check signature against declared MIME, use unique non-overwriting IDs, validate storage responses and retain original dimensions (the previous upload resize was removed). Delivery transformations remain available. Signature checks are not a full decoder; Cloudinary must successfully decode the image. Other formats are rejected explicitly.

If DB persistence or external verification fails, originals remain untouched. Uploaded but unsaved files are retained rather than guessed safe to delete. Orphan reconciliation is still manual: automatic cleanup requires a durable upload ledger. Duplicate-ID checking is not atomic without a unique asset index; races can create duplicate records but cannot destroy their shared asset.

## Required follow-up before permanent deletion

Founder approval is required for optional asset lifecycle fields/ledger and reviewed migration. Record owned asset ID, upload state, deletion intent, actor, confirmation, retry count and last failure durably. Coordinate every reference write with a deletion lock/version in a MongoDB transaction. Mark deletion pending only after a transactional reference check; block all new placements and public eligibility while pending. An idempotent worker must recheck shared ownership and references, verify Cloudinary response, retry external failures and retain recoverable tombstones. MongoDB and Cloudinary cannot share an atomic transaction. Do not enable physical deletion until this exists.

Phase 09B publication filtering, dependency checks and route invalidation remain active. No runtime deletion-pending records are created in this phase. The legacy slug ownership blocker remains unresolved: a persistent ownership registry or founder-reviewed migration is still required for externally deleted managed records that reused legacy slugs.

## Verification

15 isolated tests passed: ten existing publication tests plus nested draft/archived references, shared asset query, repeated/concurrent fail-closed deletion with mocked external failure, invalid asset identifiers and upload validation. TypeScript and focused lint passed with no errors. Tests do not prove real Atlas/Cloudinary integration, upload-orphan reconciliation, actual DB persistence failure recovery or transactional reference locking. These remain pending; no live writes or destructive calls were performed.
