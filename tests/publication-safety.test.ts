import test from "node:test";
import assert from "node:assert/strict";
import type { Photo, Project } from "../types";
import { publicProject } from "../lib/public-project";
import {
  isPublicationStatus,
  isSafeSlug,
  journalInlineSources,
  projectPhotoKeys,
  readPublicData,
  validStoryBlocks,
  visibleProjectBySlug,
  visibleProjects,
} from "../lib/publication/policy";
import { projects as legacyProjects } from "../lib/data/projects";
import PhotoModel from "../lib/db/models/Photo";
import { journalPublicationError, projectPublicationError, trailPublicationError } from "../lib/publication/server";
import { PHOTO_PUBLIC_PATHS, PHOTO_DETAIL_PATTERNS } from "../lib/publication/server";

const photo = (slug: string, published = true) => ({ slug, published } as Photo);
const series = (slug: string, primary: Photo, blocks: unknown[] = []) => ({
  slug, primary, secondaries: [primary, primary], storyBlocks: blocks,
} as Project);

test("published database records show; draft and archived records do not", () => {
  const records = [
    { slug: "published", status: "PUBLISHED" },
    { slug: "draft", status: "DRAFT" },
    { slug: "archived", status: "ARCHIVED" },
  ];
  assert.deepEqual(visibleProjects(records, []).map((item) => item.slug), ["published"]);
  assert.equal(visibleProjectBySlug(records[1], null), null);
  assert.equal(visibleProjectBySlug(records[2], null), null);
});

test("a managed slug suppresses legacy content even when unpublished", () => {
  const legacy = legacyProjects[0];
  const draft = { slug: legacy.slug, status: "DRAFT" };
  assert.equal(visibleProjectBySlug(draft, legacy), null);
  assert.equal(visibleProjects([draft], [legacy]).length, 0);
  assert.equal(visibleProjectBySlug(null, legacy), legacy);
  assert.equal(visibleProjects([], [legacy])[0], legacy);
});

test("empty database response stays available; failed read is unavailable", async () => {
  const empty = await readPublicData(async () => [], () => assert.fail("unexpected error"));
  assert.deepEqual(empty, { items: [], available: true });
  let logged = false;
  const failed = await readPublicData(async () => { throw new Error("offline"); }, () => { logged = true; });
  assert.deepEqual(failed, { items: null, available: false });
  assert.equal(logged, true);
});

test("a published series cannot expose draft media", () => {
  const cover = photo("cover");
  const draft = photo("draft", false);
  assert.equal(publicProject(series("series", draft), [cover]), null);
  assert.equal(publicProject(series("series", draft), [cover, draft]), null);
  assert.equal(publicProject(series("series", photo("archived", false)), [cover]), null);
  const resolved = publicProject(series("series", cover, [{ type: "full-width", image: draft }]), [cover]);
  assert.ok(resolved);
  assert.deepEqual(resolved.storyBlocks, []);
  assert.deepEqual(resolved.secondaries, [cover, cover]);
});

test("photo publication invalidates every public collection and detail family", () => {
  assert.deepEqual(PHOTO_PUBLIC_PATHS, ["/", "/archive", "/work", "/trails", "/journal"]);
  assert.deepEqual(PHOTO_DETAIL_PATTERNS, ["/photo/[slug]", "/work/[slug]", "/trails/[slug]", "/journal/[slug]"]);
});

test("story blocks and inline media are included in dependency checks", () => {
  const keys = projectPhotoKeys({ primary: "p1", storyBlocks: [{ type: "asymmetric-duo", dominant: { slug: "p2" }, supporting: { _id: "p3" } }] });
  assert.deepEqual(keys, ["p1", "p2", "p3"]);
  assert.equal(validStoryBlocks([{ type: "full-width", image: { slug: "p2" } }]), true);
  assert.equal(validStoryBlocks([{ type: "unknown", image: { slug: "p2" } }]), false);
  assert.deepEqual(journalInlineSources("![one](https://example.test/one) ![two](https://example.test/two)"), ["https://example.test/one", "https://example.test/two"]);
});

test("publishing a collection rejects references to unpublished photographs", async (t) => {
  t.mock.method(PhotoModel, "find", () => ({ select: () => ({ lean: async () => [{ _id: "published-id", slug: "published" }] }) }) as never);
  assert.match(await projectPublicationError({ primary: "published", storyBlocks: [{ type: "full-width", image: { slug: "draft" } }] }) ?? "", /Publish the referenced/);
  assert.match(await trailPublicationError(["published", "archived"]) ?? "", /Publish the referenced/);
  assert.equal(await projectPublicationError({ primary: "published", storyBlocks: [] }), null);
});

test("journal publication rejects unpublished inline media", async (t) => {
  t.mock.method(PhotoModel, "find", () => ({ select: () => ({ lean: async () => [] }) }) as never);
  assert.match(await journalPublicationError({ body: "![draft](https://example.test/draft)" }) ?? "", /inline photographs/);
});

test("publication status is validated at runtime", () => {
  assert.equal(isPublicationStatus("PUBLISHED"), true);
  assert.equal(isPublicationStatus("DRAFT"), true);
  assert.equal(isPublicationStatus("ARCHIVED"), true);
  assert.equal(isPublicationStatus("PUBLIC"), false);
  assert.equal(isPublicationStatus({ status: "PUBLISHED" }), false);
  assert.equal(isSafeSlug("light-studies"), true);
  assert.equal(isSafeSlug("../draft"), false);
});

test("publication actions require an admin before reaching persistence", async () => {
  const { bulkUpdatePhotoStatusAction } = await import("../app/admin/(dashboard)/photos/actions");
  const { createProjectAction } = await import("../app/admin/(dashboard)/projects/actions");
  const { createTrailAction } = await import("../app/admin/(dashboard)/trails/actions");
  const { createJournalAction } = await import("../app/admin/(dashboard)/journal/actions");
  for (const action of [
    () => bulkUpdatePhotoStatusAction([], "PUBLISHED"),
    () => createProjectAction({ status: "PUBLISHED" }),
    () => createTrailAction({ status: "PUBLISHED" }),
    () => createJournalAction({ status: "PUBLISHED" }),
  ]) await assert.rejects(action);
});
