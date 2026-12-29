import test from "node:test";
import assert from "node:assert/strict";
import {
	libraryQuery,
	metadataError,
	mergeTags,
	uploadOrientation,
	PAGE_SIZE,
} from "../lib/media/library";
import { processDraftUpload } from "../lib/media/batch";
import {
	browseLibraryAction,
	bulkMetadataAction,
	createPhotoAction,
	resolveLibrarySelectionAction,
} from "../app/admin/(dashboard)/photos/actions";
test("library query escapes literal search and bounds pagination", () => {
	const result = libraryQuery({
		search: "a.*",
		status: "DRAFT",
		location: "Patna",
		orientation: "portrait",
		year: "2025",
		featured: "yes",
		sort: "editorial",
		page: -1,
	});
	assert.equal(result.skip, 0);
	assert.equal(PAGE_SIZE, 30);
	assert.deepEqual(result.sort, { sortOrder: 1, _id: 1 });
	assert.equal(result.query.location, "Patna");
	assert.equal(result.query.featured, true);
	assert.equal(
		(result.query.$or as Record<string, { $regex: string }>[])[0].title.$regex,
		"a\\.\\*",
	);
	assert.equal(libraryQuery({ page: 2 }).skip, 30);
});
test("metadata and bulk inputs reject malformed values", () => {
	assert.match(metadataError({ tags: [{}] }) ?? "", /Invalid tags/);
	assert.match(metadataError({ featured: "yes" }) ?? "", /Invalid featured/);
	assert.match(metadataError({ sortOrder: "bad" }) ?? "", /number/);
	assert.equal(
		metadataError({ title: "Light", tags: ["India"], featured: true }),
		null,
	);
	assert.deepEqual(mergeTags(["light", "old"], ["light", "new"], ["old"]), [
		"light",
		"new",
	]);
	assert.equal(uploadOrientation(4000, 6000), "portrait");
});
test("batch processing preserves a successful asset across failed persistence and retry", async () => {
	const asset = {
		public_id: "portfolio/photos/new",
		secure_url: "https://res.cloudinary.com/demo/new",
		width: 4000,
		height: 6000,
	};
	let uploads = 0;
	let retained: typeof asset | undefined;
	const upload = async () => {
		uploads++;
		return asset;
	};
	await assert.rejects(
		() =>
			processDraftUpload(
				undefined,
				upload,
				async () => ({ error: "database unavailable" }),
				(value) => {
					retained = value;
				},
			),
		/database unavailable/,
	);
	await processDraftUpload(
		retained,
		upload,
		async () => ({}),
		() => {},
	);
	assert.equal(uploads, 1);
	const outcomes = await Promise.allSettled([
		processDraftUpload(
			undefined,
			upload,
			async () => ({}),
			() => {},
		),
		processDraftUpload(
			undefined,
			async () => {
				throw new Error("upload failure");
			},
			async () => assert.fail("must not save"),
			() => {},
		),
	]);
	assert.deepEqual(
		outcomes.map((outcome) => outcome.status),
		["fulfilled", "rejected"],
	);
});
test("library reads and mutations require the server admin boundary", async () => {
	for (const action of [
		() => browseLibraryAction(),
		() => bulkMetadataAction([], { archive: true }),
		() => createPhotoAction({ status: "PUBLISHED" }),
		() => resolveLibrarySelectionAction([]),
	])
		await assert.rejects(action);
});
