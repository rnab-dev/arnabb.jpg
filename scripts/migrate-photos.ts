import { refuseLegacyPublishing } from "../lib/publication/maintenance";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import fs from "fs";
import path from "path";
import { connectToDatabase } from "../lib/db/mongoose";
import Photo from "../lib/db/models/Photo";
import { uploadImage, deleteImage } from "../lib/storage/cloudinary";
import { allPhotos } from "../lib/data/photos";
import { v2 as cloudinaryAdmin } from "cloudinary";

async function main() {
  refuseLegacyPublishing();
  console.log("Starting Phase 31 Migration...");
  
  if (!process.env.MONGODB_URI || !process.env.CLOUDINARY_URL) {
    console.error("Missing MONGODB_URI or CLOUDINARY_URL in environment.");
    // We cannot run the script without credentials, but the script is available for the user to run.
    console.error("Migration script requires valid credentials. Exiting gracefully.");
    process.exit(1);
  }

  await connectToDatabase();
  console.log("Connected to MongoDB.");

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;
  let orphanCleanups = 0;
  let orphanCleanupFailures = 0;
  let cloudinaryReused = 0;

  for (const staticPhoto of allPhotos) {
    console.log(`\nProcessing: ${staticPhoto.slug}`);

    try {
      const existingDoc = await Photo.findOne({ slug: staticPhoto.slug });
      if (existingDoc) {
        console.log(`[SKIP] MongoDB document for slug '${staticPhoto.slug}' already exists.`);
        skipCount++;
        continue;
      }

      const localPath = path.join(process.cwd(), "public", "images", "portfolio", staticPhoto.filename);
      if (!fs.existsSync(localPath)) {
        throw new Error(`Local file not found: ${localPath}`);
      }

      const buffer = fs.readFileSync(localPath);
      // Deterministic public_id for migration to guarantee idempotency and avoid duplicates
      const publicId = `migration-${staticPhoto.slug}`;
      const fullPublicId = `portfolio/photos/${publicId}`;

      let cloudinaryResult: any;
      let existsInCloudinary = false;

      try {
        // Use Cloudinary Admin API to detect if the asset already exists from a previous run
        const resource = await cloudinaryAdmin.api.resource(fullPublicId);
        cloudinaryResult = resource;
        existsInCloudinary = true;
        cloudinaryReused++;
        console.log(`[CLOUDINARY] Reused existing asset: ${fullPublicId}`);
      } catch (err: any) {
        if (err.http_code === 404 || err.error?.http_code === 404) {
          console.log(`[CLOUDINARY] Uploading new asset...`);
          // Overwrite true guarantees safe repeated execution
          cloudinaryResult = await uploadImage(buffer, staticPhoto.filename, { public_id: publicId, overwrite: true });
        } else {
          throw err;
        }
      }

      // Map publishing semantics
      const status = staticPhoto.published ? "PUBLISHED" : "DRAFT";
      const publishedAt = staticPhoto.published ? new Date() : undefined;

      try {
        // Project and Trail ObjectIds do not exist yet, we strictly do NOT fabricate them.
        // They will be stored as null and resolved in Phase 32.
        const newPhoto = new Photo({
          slug: staticPhoto.slug,
          filename: cloudinaryResult.public_id,
          src: cloudinaryResult.secure_url,
          width: cloudinaryResult.width,
          height: cloudinaryResult.height,
          alt: staticPhoto.alt,
          orientation: staticPhoto.orientation,
          title: staticPhoto.title,
          description: staticPhoto.description,
          shortCaption: staticPhoto.shortCaption,
          category: staticPhoto.category,
          tags: staticPhoto.tags,
          location: staticPhoto.location,
          country: staticPhoto.country,
          year: staticPhoto.year,
          featured: staticPhoto.featured,
          status: status,
          publishedAt: publishedAt,
          photographerNote: staticPhoto.photographerNote,
          sortOrder: staticPhoto.sortOrder,
          projectId: null,
          trailId: null,
        });

        await newPhoto.save();
        console.log(`[SUCCESS] Migrated ${staticPhoto.slug} to MongoDB.`);
        successCount++;
      } catch (dbError) {
        console.error(`[DB_ERROR] Failed to insert ${staticPhoto.slug} into MongoDB.`, dbError);
        
        // Orphan Cleanup - only delete if we were the ones who just uploaded it
        if (!existsInCloudinary) {
          console.log(`[CLEANUP] Attempting to delete orphaned Cloudinary asset: ${cloudinaryResult.public_id}`);
          try {
            await deleteImage(cloudinaryResult.public_id);
            console.log(`[CLEANUP_SUCCESS] Deleted orphaned asset ${cloudinaryResult.public_id}`);
            orphanCleanups++;
          } catch (cleanupError) {
            console.error(`[CLEANUP_FAILURE] Could not delete orphaned asset ${cloudinaryResult.public_id}`, cleanupError);
            orphanCleanupFailures++;
          }
        }
        errorCount++;
      }
    } catch (error) {
      console.error(`[ERROR] Processing failed for ${staticPhoto.slug}:`, error);
      errorCount++;
    }
  }

  console.log("\n--- MIGRATION REPORT ---");
  console.log(`Total source images: ${allPhotos.length}`);
  console.log(`Successfully uploaded: ${successCount - cloudinaryReused}`);
  console.log(`MongoDB documents created: ${successCount}`);
  console.log(`Already-existing/skipped: ${skipCount}`);
  console.log(`Cloudinary assets reused: ${cloudinaryReused}`);
  console.log(`Orphan assets cleaned up: ${orphanCleanups}`);
  console.log(`Orphan assets that could not be deleted: ${orphanCleanupFailures}`);
  console.log(`Failures: ${errorCount}`);

  // Exit with error code if any failures occurred to signal CI or admin
  process.exit(errorCount > 0 ? 1 : 0);
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
