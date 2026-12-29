# Legacy series — read-only migration proposal

No migration, seeding or database inspection was performed. These mappings come from the intentional local exhibitions in `lib/data/projects.ts` and local photograph definitions in `lib/data/photos.ts`. They are candidate lookup keys, not verified Atlas ObjectIds.

| Existing series slug | Primary / cover slug | Referenced photo slugs (source order, deduplicated) |
| --- | --- | --- |
| `observations` | `untitled-2227` | `untitled-2227`, `alleyway-2216`, `stillness-3361`, `street-light-2218`, `threshold-3355`, `passage-2441` |
| `light-studies` | `expanse-2740` | `expanse-2740`, `silhouette-2494`, `night-glow-2154`, `glow-2270`, `night-temple-2590` |
| `architectural-details` | `structure-2055` | `structure-2055`, `minaret-2223`, `dome-2262`, `symmetry-2321`, `doorway-2256`, `carving-2225`, `tower-2226` |

## Ownership and metadata review

Before any write, inventory every project record (including draft/archived) for these slugs and any historical ownership evidence. A matching record already owns the slug under current policy; deleted ownership cannot be inferred from absence. Approve a durable ownership/tombstone policy before migration. Do not create a draft at a legacy slug: doing so would suppress its intentional public exhibition immediately.

Resolve each photograph slug to exactly one existing database ObjectId; verify current publication state, source URL, title, caption, dimensions and orientation against the founder’s intended image. Local filenames/IDs and Cloudinary public IDs are not interchangeable. Compare series year/category/location/tags/description and each photo’s current metadata; category differences, mismatched titles and unsuitable covers require founder judgement. Do not automatically “correct” them. Exact current database conflicts remain unknown.

## Proposed approved migration procedure

1. Obtain founder approval of slug ownership, all photo mappings and metadata differences; export a backup and a dry-run report.
2. Translate the seven existing block shapes to canonical references while preserving block order, paired-image order and editorial text. Preserve primary and both secondary roles. Flag unknown blocks or sequences longer than the two displayed images for review; never truncate silently.
3. Under an explicitly approved compatibility rollout, create or update managed records with an already validated published snapshot and a separate editable draft atomically. Coordinate static-registry retirement with persistent ownership. Never seed as part of simply opening the editor.
4. Verify the public listing/detail/homepage, exact image identities and proportions, block order, draft isolation, direct slug eligibility, reference reports and rollback before retiring any static entry.
5. Record old/new IDs and keep a rollback mapping. Publish or migrate only the exact founder-approved records.

This proposal grants no authority to execute a migration.
