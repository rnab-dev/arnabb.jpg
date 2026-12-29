import { refuseLegacyPublishing } from "../lib/publication/maintenance";

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db/mongoose";
import Photo from "../lib/db/models/Photo";
import JournalEntry from "../lib/db/models/JournalEntry";

async function main() {
  refuseLegacyPublishing();
  console.log("Connecting to MongoDB Atlas...");
  await connectToDatabase();
  console.log("Connected successfully.");

  const coverPhotoSlug = "doorway-2256";
  const relatedPhotoSlugs = [
    "passage-2441",
    "structure-2055",
    "threshold-3355",
    "symmetry-2321"
  ];

  // Find cover photo
  const coverDoc = await Photo.findOne({ slug: coverPhotoSlug });
  if (!coverDoc) {
    throw new Error(`Cover photo with slug '${coverPhotoSlug}' not found in MongoDB`);
  }
  console.log(`Cover photo found: ${coverDoc.title} (${coverDoc.slug}) -> ID: ${coverDoc._id}`);

  // Find related photos
  const relatedDocs = await Photo.find({ slug: { $in: relatedPhotoSlugs } });
  console.log(`Found ${relatedDocs.length} related photos in MongoDB:`);
  relatedDocs.forEach(p => { console.log(` - ${p.title} (${p.slug}) -> ID: ${p._id}`); });

  // Preserve order
  const relatedIds = relatedPhotoSlugs
    .map(slug => relatedDocs.find(p => p.slug === slug)?._id)
    .filter(Boolean);

  const essayBody = `There is a particular quality of silence that exists only within the deep embrasures of stone architecture. In the late afternoon, when the dry warmth of the subcontinent begins its slow retreat, sunlight loses its harsh perpendicular intensity and begins to rake across surfaces at a low, acute angle. It strikes lime plaster, weathered brick, and carved sandstone not as a flood, but as an incision. A doorway ceases to be merely a structural passage; it becomes an aperture through which the day measures its own passing.

To photograph architecture in this manner is not to document a building's functional dimensions or its civic grandeur. It is, instead, an exercise in prolonged attention. The eye must unlearn the habit of scanning for the monumental and learn to inhabit the transitional zones—the door frames where exterior glare dissolves into interior coolness, the narrow passages where walls lean into one another, and the corners where centuries of accumulated dust soften the sharpest right angles.

## The Weight of Stone and the Lightness of Sun

When standing before the doorway captured in this study, one is struck first by the sheer physical mass of the masonry. The lintel bears tons of dead weight, yet the light falling upon its right jamb feels weightless, almost liquid. It grazes the rough stippling of the wall, throwing every minor imperfection into high relief. A fissure in the plaster becomes a river of shadow; a slight bow in the timber lintel reveals the strain of decades. Light here does not illuminate; it sculpts.

In modern spaces, light is distributed evenly, banishing ambiguity with the flick of a switch. But in older structures, darkness is an active participant in the architectural design. The deep reveal of a portal creates a buffer of shadow—a visual threshold that prepares the human nervous system before it crosses into the interior sanctum. Standing with a camera in these vestibules, one waits for the light to touch a specific edge, knowing that in twenty minutes the angle will collapse and the geometry will vanish into ambient twilight.

### The Discipline of the Static Frame

Working with a fixed focal length enforces a rigorous discipline upon the photographer. You cannot zoom away from an awkward angle or force a perspective that does not exist in the space. You must move your own body forward, step back into the heat of the road, or press your shoulders against an opposing wall until the vertical lines settle into balance. Often, the composition requires waiting thirty minutes for a pedestrian to pass entirely out of the frame—or, conversely, waiting for a single shadow to lengthen by two inches until it anchors the lower third of the composition.

> Architecture is frozen music, Goethe famously suggested; but in the photographic frame, architecture is frozen time waiting for the sun to grant it temporary breath.

---

## Thresholds as Pauses in Time

Every journey through a city or an ancient town is comprised of hundreds of unremembered crossings. We step over stone sills, duck beneath low arches, and move through shadowed alleys without registering the shift in acoustic pressure or the drop in air temperature. Photography arrests this unthinking momentum. By isolating the threshold—framing the worn sill, the textured wall, and the silent corridor beyond—the photograph invites the viewer to pause at the exact boundary between where they were and where they are going.

In the accompanying studies of symmetrical arches and narrowing passageways, this investigation continues. Notice how symmetry in these structures is never sterile; it is always tempered by the hand of the mason and the gradual erosion of the elements. One side of an arch is kissed by the morning breeze; the other gathers damp moss during the monsoon. The camera records both the ideal mathematical geometry envisioned by the architect and the humble, tactile reality preserved by the passage of time.

Ultimately, this archive of quiet spaces is not an archive of nostalgia. It is an argument for stillness. In an age characterized by accelerating velocity and constant distraction, these ancient doorways remind us that the most profound experiences often occur not at the destination, but in the doorway itself—in that solitary moment of pause before taking the next step.`;

  const entryData = {
    slug: "the-geometry-of-silence",
    title: "The Geometry of Silence",
    excerpt: "An inquiry into the quiet spaces between arrival and departure—how raking light, aged plaster, and geometric apertures turn ordinary architectural thresholds into sanctuaries of stillness.",
    body: essayBody,
    date: new Date("2026-10-24T10:00:00.000Z"),
    coverImage: coverDoc._id,
    relatedPhotoIds: relatedIds,
    tags: ["ARCHITECTURE", "LIGHT", "OBSERVATION", "ESSAY"],
    status: "PUBLISHED" as const,
    publishedAt: new Date("2026-10-24T10:00:00.000Z"),
  };

  const upserted = await JournalEntry.findOneAndUpdate(
    { slug: entryData.slug },
    { $set: entryData },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("\nJournal Entry successfully published to MongoDB!");
  console.log(`Document ID: ${upserted._id}`);
  console.log(`Slug: ${upserted.slug}`);
  console.log(`Title: ${upserted.title}`);
  console.log(`Status: ${upserted.status}`);
  console.log(`Date: ${upserted.date}`);
  console.log(`Cover Photo ID: ${upserted.coverImage}`);
  console.log(`Related Photos count: ${upserted.relatedPhotoIds.length}`);
  console.log(`Tags: ${upserted.tags.join(", ")}`);

  // Verify finding with populate
  const populated = await JournalEntry.findById(upserted._id)
    .populate("coverImage")
    .populate("relatedPhotoIds")
    .lean();

  console.log("\nPopulated Verification Check:");
  console.log(`Cover Photo populated title: ${(populated?.coverImage as any)?.title}`);
  console.log(`Cover Photo populated src: ${(populated?.coverImage as any)?.src}`);
  console.log(`Related Photos populated count: ${((populated as any)?.relatedPhotoIds || []).length}`);

  await mongoose.disconnect();
  console.log("\nFinished and disconnected.");
}

main().catch(err => {
  console.error("Migration error:", err);
  process.exit(1);
});
