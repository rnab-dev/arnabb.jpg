# Phase 09B publication boundary

MongoDB is authoritative for photographs, trails and journal entries. Public reads of these collections never substitute static fixtures when Atlas is unavailable or a published query is empty. Their pages distinguish unavailable data from an empty published collection. Homepage and Selected Works use only published database photographs when presenting series.

The three source-defined series in `lib/data/projects.ts` remain an **explicit legacy exhibition**. They are visible only while the database is available and no project record of any status owns the same slug; their photographs must also be published in MongoDB. Admin actions now reject creation or renaming into a legacy slug and reject deletion of an existing managed project with a legacy slug. This preserves current static series without treating every missing managed record as a fallback.

**Founder decision still required:** without a persistent ownership/tombstone registry or a reviewed migration, code cannot distinguish a never-managed legacy slug from a previously managed project of the same slug deleted outside these admin actions. A read-only database inventory should identify existing collisions. Until ownership is settled, do not externally delete a managed record with a legacy slug. This phase does not create records, migrate content or assign ownership silently.

Publication actions now validate status values and slugs at runtime, check published media dependencies for series, trails and journal entries, and reject unpublishing photographs used by published collections. Deletion rejects known references even if a caller attempts to force it. Photo changes revalidate homepage, archive, Selected Works, Trails, Journal and their detail route families. Previously published slugs cannot be changed through these actions until redirects are supported.

The remaining live checks are Atlas content inventory, old-record shape and slug collisions, Cloudinary asset/reference consistency, and end-to-end route revalidation under the deployed cache. Existing Cloudinary deletion ordering and asset lifecycle are deferred to the media integrity phase.
