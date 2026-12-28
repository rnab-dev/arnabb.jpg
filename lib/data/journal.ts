import { JournalEntry } from "../../types";

export const journalEntries: JournalEntry[] = [
  {
    id: "journal-geometry-of-silence",
    slug: "the-geometry-of-silence",
    title: "The Geometry of Silence",
    excerpt: "An inquiry into the quiet spaces between arrival and departure—how raking light, aged plaster, and geometric apertures turn ordinary architectural thresholds into sanctuaries of stillness.",
    body: `There is a particular quality of silence that exists only within the deep embrasures of stone architecture. In the late afternoon, when the dry warmth of the subcontinent begins its slow retreat, sunlight loses its harsh perpendicular intensity and begins to rake across surfaces at a low, acute angle. It strikes lime plaster, weathered brick, and carved sandstone not as a flood, but as an incision. A doorway ceases to be merely a structural passage; it becomes an aperture through which the day measures its own passing.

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

Ultimately, this archive of quiet spaces is not an archive of nostalgia. It is an argument for stillness. In an age characterized by accelerating velocity and constant distraction, these ancient doorways remind us that the most profound experiences often occur not at the destination, but in the doorway itself—in that solitary moment of pause before taking the next step.`,
    date: "Oct 24, 2026",
    coverImage: "photo-2256",
    relatedTrailId: "trail-delhi",
    relatedPhotoIds: ["photo-2441", "photo-2055", "photo-3355", "photo-2321"],
    tags: ["ARCHITECTURE", "LIGHT", "OBSERVATION", "ESSAY"],
    published: true
  },
  // Draft journal entries — data structure only, not publicly exposed or populated
  {
    id: "journal-first-photograph",
    slug: "first-photograph",
    title: "The first photograph I ever remember taking",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["PERSONAL", "MEMORY"],
    published: false
  },
  {
    id: "journal-ordinary-things",
    slug: "photographing-ordinary-things",
    title: "Why I photograph ordinary things",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["PHILOSOPHY", "DOCUMENTARY"],
    published: false
  },
  {
    id: "journal-walking-without-looking",
    slug: "walking-without-looking",
    title: "Walking without looking for a photograph",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["STREET", "OBSERVATION"],
    published: false
  },
  {
    id: "journal-almost-didnt-take",
    slug: "photographs-almost-didnt-take",
    title: "The photographs I almost didn't take",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: null,
    relatedPhotoIds: [],
    tags: ["BEHIND THE SCENES"],
    published: false
  },
  {
    id: "journal-varanasi-lessons",
    slug: "learning-from-varanasi",
    title: "What I learned from photographing Varanasi",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: "trail-varanasi",
    relatedPhotoIds: [],
    tags: ["TRAVEL", "PLACE", "VARANASI"],
    published: false
  },
  {
    id: "journal-blurry-kaziranga",
    slug: "blurry-kaziranga",
    title: "A blurry photograph from Kaziranga",
    excerpt: null,
    body: null,
    date: null,
    coverImage: null,
    relatedTrailId: "trail-assam",
    relatedPhotoIds: [],
    tags: ["MEMORY", "NATURE"],
    published: false
  }
];

export function getJournalEntryBySlug(slug: string): JournalEntry | undefined {
  return journalEntries.find(j => j.slug === slug);
}
