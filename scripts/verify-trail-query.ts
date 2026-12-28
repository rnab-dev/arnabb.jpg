import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import mongoose from "mongoose";
import {
  getPublishedTrails,
  getTrailBySlug,
  getTrailPhotos,
  getTrailCoverPhoto
} from "../lib/data/queries";

async function verify() {
  console.log("=== VERIFYING TRAILS DATA & QUERIES ===\n");

  console.log("1. Testing getPublishedTrails()...");
  const publishedTrails = await getPublishedTrails();
  console.log(`Published trails count: ${publishedTrails.length}`);
  publishedTrails.forEach(t => {
    console.log(`- [${t.id}] slug: "${t.slug}", name: "${t.name}", location: "${t.location}", published: ${t.published}`);
  });

  if (publishedTrails.length === 0) {
    console.error("ERROR: No published trails found!");
    process.exit(1);
  }

  const targetSlug = "delhi";
  console.log(`\n2. Testing getTrailBySlug('${targetSlug}')...`);
  const trail = await getTrailBySlug(targetSlug);
  if (!trail) {
    console.error(`ERROR: Trail '${targetSlug}' not found!`);
    process.exit(1);
  }

  console.log(`Found Trail: "${trail.name}"`);
  console.log(`Slug: ${trail.slug}`);
  console.log(`Location: ${trail.location}, ${trail.country}`);
  console.log(`Date: ${trail.date}`);
  console.log(`Days: ${trail.days}`);
  console.log(`Short Description: ${trail.shortDescription?.slice(0, 70)}...`);
  console.log(`Diary length: ${trail.diary?.length} chars`);
  console.log(`Transit: ${trail.howToGetThere?.slice(0, 50)}...`);
  console.log(`Photo Notes: ${trail.photographyNotes?.slice(0, 50)}...`);
  console.log(`Favourite Spots count: ${trail.favouriteSpots.length}`);
  console.log(`PhotoIds in trail doc: [${trail.photoIds.join(", ")}]`);

  console.log(`\n3. Testing getTrailCoverPhoto('${trail.id}')...`);
  const cover = await getTrailCoverPhoto(trail.id);
  if (!cover) {
    console.error("ERROR: Cover photo returned null!");
    process.exit(1);
  }
  console.log(`Cover Photo: "${cover.title}" (${cover.slug})`);
  console.log(`Orientation: ${cover.orientation}`);
  console.log(`Cloudinary src: ${cover.src}`);

  console.log(`\n4. Testing getTrailPhotos('${trail.id}')...`);
  const photos = await getTrailPhotos(trail.id);
  console.log(`Retrieved ${photos.length} photos in curated sequence:`);
  photos.forEach((p, idx) => {
    console.log(` ${(idx + 1).toString().padStart(2, "0")}. [${p.id}] "${p.title}" (${p.slug}) - ${p.orientation} -> ${p.src.slice(0, 60)}...`);
    if (p.photographerNote) {
      console.log(`     Field Note: "${p.photographerNote.slice(0, 60)}..."`);
    }
  });

  if (photos.length !== 11) {
    console.warn(`WARNING: expected 11 photos, received ${photos.length}`);
  }

  // Verify first photo is alleyway-2216
  if (photos[0]?.slug !== "alleyway-2216") {
    console.error(`ERROR: Expected first photo to be alleyway-2216, but got ${photos[0]?.slug}`);
    process.exit(1);
  }

  console.log("\nAll Trail queries verified successfully!");
  await mongoose.disconnect();
}

verify().catch(err => {
  console.error("Verification failed:", err);
  process.exit(1);
});

