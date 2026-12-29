import test from "node:test";
import assert from "node:assert/strict";
import { v2 as cloudinary } from "cloudinary";
import { containsPhoto, sharedAssetReferences } from "../lib/media/references";
import { deleteImage, verifyUploadedAsset } from "../lib/storage/cloudinary";
import { imageMime, validUploadResult } from "../lib/media/upload-validation";
import PhotoModel from "../lib/db/models/Photo";

const photo = { _id: "507f1f77bcf86cd799439011", slug: "light", src: "https://example.test/light.jpg" };
test("nested story blocks and draft/archived references are detected", () => {
  for (const status of ["DRAFT", "PUBLISHED", "ARCHIVED"]) {
    assert.equal(containsPhoto({ status, storyBlocks: [{ nested: { images: [{ slug: photo.slug }] } }] }, photo), true);
    assert.equal(containsPhoto({ status, body: `![Light](${photo.src})` }, photo), true);
  }
  assert.equal(containsPhoto({ images: ["another-photo"] }, photo), false);
});
test("shared assets are queried independently of reverse references", async t => {
  t.mock.method(PhotoModel, "countDocuments", (query: unknown) => {
    assert.deepEqual(query, { filename: "portfolio/photos/shared", _id: { $ne: photo._id } });
    return Promise.resolve(2);
  });
  assert.equal(await sharedAssetReferences("portfolio/photos/shared", photo._id), 2);
});
test("physical deletion is disabled, repeatable and cannot race a new reference", async t => {
  let calls = 0;
  t.mock.method(cloudinary.uploader, "destroy", (() => { calls++; throw new Error("external failure"); }) as never);
  await Promise.all([deleteImage("portfolio/photos/original"), deleteImage("arbitrary-id")].map(promise => assert.rejects(promise, /disabled/)));
  assert.equal(calls, 0);
  assert.equal(containsPhoto({ photoIds: [photo._id] }, photo), true);
});
test("invalid asset identifiers never reach storage", async t => {
  t.mock.method(cloudinary.api, "resource", (() => assert.fail("unexpected storage request")) as never);
  await assert.rejects(() => verifyUploadedAsset("outside/owned/folder"), /Invalid asset/);
});
test("upload bytes and server response require supported image metadata", () => {
  assert.equal(imageMime(Buffer.from([255,216,255,0])), "image/jpeg");
  assert.equal(imageMime(Buffer.from("<svg/>")), null);
  assert.equal(validUploadResult({ public_id: "portfolio/photos/abc", secure_url: "https://res.cloudinary.com/demo/image/upload/abc", width: 6000, height: 4000 }), true);
  assert.equal(validUploadResult({ public_id: "arbitrary", secure_url: "http://example.test", width: 0, height: 0 }), false);
});
