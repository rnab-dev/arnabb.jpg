import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import {
  getPublishedJournalEntries,
  getJournalEntryBySlug,
  getJournalEntryCoverPhoto,
  getPhotosByIds
} from "../lib/data/queries";
import mongoose from "mongoose";

async function verify() {
  console.log("Testing getPublishedJournalEntries()...");
  const entries = await getPublishedJournalEntries();
  console.log(`Published entries count: ${entries.length}`);
  entries.forEach(e => {
    console.log(`- [${e.id}] slug: "${e.slug}", title: "${e.title}", published: ${e.published}`);
  });

  const targetSlug = "the-geometry-of-silence";
  console.log(`\nTesting getJournalEntryBySlug('${targetSlug}')...`);
  const entry = await getJournalEntryBySlug(targetSlug);
  if (!entry) {
    console.error(`ERROR: Entry '${targetSlug}' not found!`);
    process.exit(1);
  }

  console.log(`Found entry: ${entry.title}`);
  console.log(`Excerpt: ${entry.excerpt?.slice(0, 80)}...`);
  console.log(`Body length: ${entry.body?.length} chars`);
  console.log(`Date: ${entry.date}`);
  console.log(`CoverImage ID: ${entry.coverImage}`);
  console.log(`RelatedPhotoIds: [${entry.relatedPhotoIds.join(", ")}]`);

  console.log("\nTesting getJournalEntryCoverPhoto()...");
  const cover = await getJournalEntryCoverPhoto(entry);
  if (!cover) {
    console.error("ERROR: Cover photo returned null!");
    process.exit(1);
  }
  console.log(`Cover photo loaded: "${cover.title}"`);
  console.log(`Cover src: ${cover.src}`);
  console.log(`Cover orientation: ${cover.orientation}`);
  console.log(`Cover shortCaption: ${cover.shortCaption}`);

  console.log("\nTesting getPhotosByIds(entry.relatedPhotoIds)...");
  const related = await getPhotosByIds(entry.relatedPhotoIds);
  console.log(`Loaded ${related.length} related photos:`);
  related.forEach((p, idx) => {
    console.log(` ${idx + 1}. [${p.id}] "${p.title}" (${p.slug}) -> src: ${p.src}`);
  });

  if (related.length !== entry.relatedPhotoIds.length) {
    console.warn(`WARNING: expected ${entry.relatedPhotoIds.length} related photos, got ${related.length}`);
  }

  console.log("\nAll queries verified successfully!");
  await mongoose.disconnect();
}

verify().catch(err => {
  console.error("Verification failed:", err);
  process.exit(1);
});

