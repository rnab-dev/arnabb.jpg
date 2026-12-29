import { refuseLegacyPublishing } from "../lib/publication/maintenance";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/mongoose";
import Photo from "../lib/db/models/Photo";
import Trail from "../lib/db/models/Trail";
import JournalEntry from "../lib/db/models/JournalEntry";

async function main() {
  refuseLegacyPublishing();
  console.log("Connecting to MongoDB Atlas...");
  await connectToDatabase();
  console.log("Connected successfully.");

  // Curated 11 photographs in sequence:
  const sequenceSlugs = [
    "alleyway-2216",      // 01: Hero/Opening: Walking into the old city gallis
    "minaret-2223",       // 02: Architectural scale: Sandstone minaret against sky
    "carving-2225",       // 03: Tactile masonry: Intricate geometric carving
    "structure-2055",     // 04: Masonry mass: Quiet geometry of built materials
    "tower-2226",         // 05: Vertical ascent: Stark geometry of the tower
    "doorway-2256",       // 06: Threshold: Weathered wall and doorway as canvas of light
    "symmetry-2321",      // 07: Symmetrical order: Architectural lines
    "dome-2262",          // 08: Interior elevation: Looking up at ribbed dome
    "passage-2441",       // 09: Deep corridor: Unhurried view through archway
    "street-light-2218",  // 10: Falling dusk: Twilight and warm street glow
    "night-temple-2590"   // 11: Closing: Night illumination against the dark
  ];

  console.log("\nFinding photos in MongoDB...");
  const photoDocs = await Photo.find({ slug: { $in: sequenceSlugs } });
  console.log(`Found ${photoDocs.length} of ${sequenceSlugs.length} photos in database.`);

  if (photoDocs.length !== sequenceSlugs.length) {
    const foundSlugs = photoDocs.map(p => p.slug);
    const missing = sequenceSlugs.filter(s => !foundSlugs.includes(s));
    console.error("Missing photo slugs:", missing);
    throw new Error("Cannot proceed with missing photographs.");
  }

  // Preserve exact sequence order
  const orderedPhotoDocs = sequenceSlugs.map(slug => {
    const doc = photoDocs.find(p => p.slug === slug);
    if (!doc) throw new Error(`Missing doc for slug ${slug}`);
    return doc;
  });

  const orderedPhotoIds = orderedPhotoDocs.map(doc => doc._id);

  console.log("\nCurated Sequence Order:");
  orderedPhotoDocs.forEach((p, idx) => {
    console.log(` ${(idx + 1).toString().padStart(2, "0")}. [${p._id}] ${p.title} (${p.slug}) - ${p.orientation}`);
  });

  // Enrich photographer notes on 2 key photos for the "Field Observations" diary section
  await Photo.updateOne(
    { slug: "doorway-2256" },
    {
      $set: {
        photographerNote: "I stood in this threshold for twenty minutes waiting for the sun to clear the adjacent roofline. When it hit the lime plaster, the entire wall seemed to ignite with a warm, powdery luminescence."
      }
    }
  );

  await Photo.updateOne(
    { slug: "passage-2441" },
    {
      $set: {
        photographerNote: "The cool drop in temperature when stepping under this archway was immediate. In the heat of the afternoon, these deep stone passages act as microclimates of calm."
      }
    }
  );

  const trailDiary = `To walk through the historic layers of Delhi with a camera is to realize that the city does not reveal itself in broad daylight. The midday sun bleaches its subtleties, flattening sandstone into dust and overwhelming the senses with the clamor of modern traffic. But in the early morning before the bazaars unlatch their wooden shutters, and again in the late afternoon when the winter dust suspends amber light in the air, the city transforms into an archive of quiet geometries.

Over four days, this visual record followed the rhythm of the light across Mehrauli, the courtyards of the Sultanate monuments, and the intimate alleys of the old walled quarter. Photography here becomes an exercise in subtraction. Rather than documenting the clamor of the metropolis, the lens seeks the intervals between activities: a weathered timber lintel resting above lime-washed plaster, the oblique shadow of a minaret falling across cracked flagstones, and the sudden coolness that greets you when stepping through an arched passage.

The stone here has absorbed centuries of touch and weather. Where red sandstone meets grey quartzite, one sees the contrasting decisions of artisans who worked seven hundred years apart. In the quiet courtyard of a monument, the geometry of a carved screen (jali) does not merely filter the glare—it punctuates time itself, casting intricate tapestries of shadow that march slowly across the floor with the passing of each hour.

As darkness arrives, the character of the city changes once more. The artificial glow of tungsten streetlamps and single sodium bulbs outside tea stalls creates tight pools of warmth amidst the cavernous dark. Standing in an alleyway as night settles, one feels the enduring permanence of the built environment: quiet, dignified, and entirely indifferent to the rush of modern life.`;

  const trailData = {
    slug: "delhi",
    name: "Delhi",
    location: "Old Delhi",
    country: "India",
    date: new Date("2025-11-15T00:00:00Z"),
    shortDescription: "An unhurried visual record of Delhi's historic quarters—moving between Sultanate stone towers, carved sandstone jalis, and the quiet hour when twilight settles over ancient corridors.",
    diary: trailDiary,
    howToGetThere: "Direct transit via the Delhi Metro (Yellow and Violet lines) provides reliable access to the historic quarters of Chandni Chowk, Jama Masjid, and Qutb Minar, avoiding gridlock in the outer perimeter.",
    gettingAround: "Exploration is best done entirely on foot. Bring sturdy footwear for uneven flagstones and brick passages. Cycle rickshaws are practical for traversing the wider arterial bazaars between the monuments.",
    photographyNotes: "Winter light between November and February offers the finest conditions, when low-angled sun cuts through ambient haze without harsh midday glare. A fast 35mm or 50mm prime lens is ideal for moving quickly between high-contrast sunlight and deep interior corridors. Tripods require prior permits at ASI protected sites; handheld shooting with high ISO discipline is recommended.",
    favouriteSpots: [
      "Mehrauli Archaeological Park — early dawn mist across Sultanate tombs and overgrown quartzite ruins.",
      "The northern gallis of Shahjahanabad — narrow residential alleyways where shadows linger throughout the day.",
      "Qutb Complex perimeter — late afternoon raking light illuminating 12th-century stone carvings and calligraphy.",
      "Agrasen ki Baoli — geometric descent into shadow away from the noise of the surrounding modern avenues."
    ],
    days: 4,
    photoIds: orderedPhotoIds,
    status: "PUBLISHED" as const,
    publishedAt: new Date("2025-11-15T00:00:00Z"),
  };

  const upsertedTrail = await Trail.findOneAndUpdate(
    { slug: trailData.slug },
    { $set: trailData },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  console.log("\nTrail successfully published to MongoDB!");
  console.log(`Document ID: ${upsertedTrail._id}`);
  console.log(`Slug: ${upsertedTrail.slug}`);
  console.log(`Name: ${upsertedTrail.name}`);
  console.log(`Location: ${upsertedTrail.location}, ${upsertedTrail.country}`);
  console.log(`Days: ${upsertedTrail.days}`);
  console.log(`Photo Count: ${upsertedTrail.photoIds.length}`);
  console.log(`Status: ${upsertedTrail.status}`);

  // Link photos to this trailId
  await Photo.updateMany(
    { _id: { $in: orderedPhotoIds } },
    { $set: { trailId: upsertedTrail._id } }
  );
  console.log(`Updated trailId on ${orderedPhotoIds.length} photo documents.`);

  // Link our published journal entry to this trail as well!
  await JournalEntry.updateOne(
    { slug: "the-geometry-of-silence" },
    { $set: { relatedTrailId: upsertedTrail._id } }
  );
  console.log("Cross-linked Journal Entry 'the-geometry-of-silence' to Trail 'delhi'.");

  // Verify finding with populate
  const populated = await Trail.findById(upsertedTrail._id)
    .populate("photoIds")
    .lean();

  console.log("\nPopulated Verification Check:");
  console.log(`Photo count in populated trail: ${((populated as any)?.photoIds || []).length}`);
  console.log(`First photo title: ${(populated as any)?.photoIds[0]?.title}`);
  console.log(`First photo Cloudinary URL: ${(populated as any)?.photoIds[0]?.src}`);

  await mongoose.disconnect();
  console.log("\nFinished and disconnected.");
}

main().catch(err => {
  console.error("Publishing error:", err);
  process.exit(1);
});

