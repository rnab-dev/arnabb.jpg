import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
	contentError,
	contentPhotoKeys,
	fromRecord,
	inlinePhotoIds,
	validDate,
	type TrailDraft,
	type JournalDraft,
} from "../lib/editorial/content";
import {
	revisionFilter,
	draftRevisionUpdate,
} from "../lib/editorial/revisions";
import { moveItem } from "../lib/series/composition";
import { containsPhoto } from "../lib/media/references";
import { safeHref } from "../lib/editorial/markdown";
import MarkdownBody from "../components/editorial/MarkdownBody";
import {
	editorialDependencyError,
	publishContent,
	loadContentPreview,
} from "../lib/editorial/workflow";
import { saveEditorialAction } from "../app/admin/editorial-actions";
import PhotoModel from "../lib/db/models/Photo";
import type { Photo } from "../types";
const id = "507f1f77bcf86cd799439011";
const trail = {
	...fromRecord("trails", { name: "A real journey", slug: "a-real-journey" }),
	photoIds: [id],
} as TrailDraft;
const journal = {
	...fromRecord("journal", { title: "An observation", slug: "an-observation" }),
	body: `![An observed detail](photo:${id})\n*A contextual caption*`,
} as JournalDraft;
test("trail chapters are optional, ordered and validate contextual placements", () => {
	assert.equal(contentError("trails", trail, true), null);
	const chapter = {
		id: "one",
		title: "Arrival",
		day: "",
		date: "",
		body: "Recorded observations",
		photos: [{ photoId: id, caption: "Caption", alt: "Detail" }],
	};
	const draft = { ...trail, chapters: [chapter, { ...chapter, id: "two" }] };
	assert.equal(contentError("trails", draft, true), null);
	assert.deepEqual(
		moveItem(draft.chapters, 0, 1).map((chapter) => chapter.id),
		["two", "one"],
	);
	assert.match(
		contentError("trails", { ...draft, chapters: [chapter, chapter] }) ?? "",
		/duplicate/,
	);
	assert.match(
		contentError("trails", {
			...draft,
			chapters: [
				{ ...chapter, photos: [{ photoId: "bad", caption: "", alt: "" }] },
			],
		}) ?? "",
		/IDs/,
	);
	assert.equal(validDate("2026-02-31"), false);
	assert.equal(validDate("2024-02-29"), true);
});
test("inline stable references participate in dependency extraction and inspection", () => {
	assert.deepEqual(inlinePhotoIds(journal.body), [id]);
	assert.deepEqual(contentPhotoKeys("journal", journal), [id]);
	assert.equal(
		containsPhoto(
			{ editorialDraft: journal },
			{ _id: id, slug: "detail", src: "https://example.test/original" },
		),
		true,
	);
	assert.equal(
		containsPhoto(
			{ body: `![Detail](photo:${id.toUpperCase()})` },
			{ _id: id, slug: "detail", src: "https://example.test/original" },
		),
		true,
	);
	assert.match(
		contentError("journal", { ...journal, body: "![broken](photo:bad)" }) ?? "",
		/inline/,
	);
});
test("safe Markdown escapes HTML and blocks dangerous link schemes", () => {
	const html = renderToStaticMarkup(
		createElement(MarkdownBody, {
			body: "<script>alert(1)</script>\n\n[bad](javascript:alert)\n\n[good](https://example.test)\n\n## Heading\n\n> Quote\n\n- One\n- Two",
			inlinePhotos: [],
			returnHref: "/journal/test",
		}),
	);
	assert.ok(html.includes("&lt;script&gt;"));
	assert.equal(html.includes("<script>"), false);
	assert.equal(html.includes('href="javascript:'), false);
	assert.ok(html.includes('href="https://example.test"'));
	assert.ok(html.includes("<h2>Heading</h2>"));
	assert.ok(html.includes("<blockquote>"));
	assert.ok(html.includes("<ul>"));
	for (const href of [
		"javascript:alert(1)",
		"data:text/html,test",
		"//external.test",
		"/\\external.test",
		"https:\n//example.test",
	])
		assert.equal(safeHref(href), null);
});
test("registered inline IDs render original dimensions, contextual alt and captions", () => {
	const photo = {
		id: "legacy-id",
		databaseId: id,
		src: "/images/portfolio/IMG_2055.jpg",
		width: 600,
		height: 800,
		title: "Original title",
		alt: "Original alt",
		published: true,
	} as Photo;
	const html = renderToStaticMarkup(
		createElement(MarkdownBody, {
			body: journal.body,
			inlinePhotos: [photo],
			returnHref: "/journal/test",
		}),
	);
	assert.ok(html.includes('alt="An observed detail"'));
	assert.ok(html.includes("A contextual caption"));
	assert.ok(html.includes('width="600"'));
	const missing = renderToStaticMarkup(
		createElement(MarkdownBody, {
			body: journal.body,
			inlinePhotos: [],
			returnHref: "/journal/test",
		}),
	);
	assert.equal(missing.includes("<img"), false);
});
test("adapting old records preserves Markdown, timestamps and flat sequences without mutation", () => {
	const original = {
		...journal,
		body: "Existing **Markdown**.\n\n![original](https://example.test/original)",
		date: new Date("2026-01-02T03:04:05.123Z"),
		tags: ["light"],
	};
	const draft = fromRecord("journal", original) as JournalDraft;
	draft.tags.push("new");
	assert.deepEqual(original.tags, ["light"]);
	assert.equal(draft.body, original.body);
	assert.equal(draft.date, original.date.toISOString());
	const old = fromRecord("trails", {
		name: trail.name,
		slug: trail.slug,
		photoIds: [id],
		diary: "Unchanged diary",
	}) as TrailDraft;
	assert.deepEqual(old.chapters, []);
	assert.deepEqual(old.photoIds, [id]);
	assert.equal(old.diary, "Unchanged diary");
	assert.equal(old.date, "");
});
test("missing or unpublished photos cannot validate for publication", async (t) => {
	t.mock.method(PhotoModel, "find", ((query: Record<string, unknown>) => {
		assert.equal(query.status, "PUBLISHED");
		return { lean: async () => [] };
	}) as never);
	assert.match(
		(await editorialDependencyError("journal", journal, true)) ?? "",
		/unpublished/,
	);
	assert.match(
		(await editorialDependencyError("trails", trail, true)) ?? "",
		/unpublished/,
	);
});
test("preview, saves and publication require server authentication", async () => {
	for (const action of [
		() => loadContentPreview("trails", id, 1),
		() => loadContentPreview("journal", id, 1),
		() => publishContent("trails", id, 1),
		() => publishContent("journal", id, 1),
		() => saveEditorialAction("journal", id, journal, 1),
	])
		await assert.rejects(action);
});
test("both editors share the existing stale-revision predicate", () => {
	assert.deepEqual(revisionFilter(id, 3), { _id: id, revision: 3 });
	assert.deepEqual(revisionFilter(id, 0), {
		_id: id,
		$or: [{ revision: 0 }, { revision: { $exists: false } }],
	});
});

test("draft revision updates cannot overwrite live fields", () => {
	const live = {
		status: "PUBLISHED",
		body: "Live article",
		date: "2026-01-01",
	};
	const editable = structuredClone(journal);
	const update = draftRevisionUpdate(editable);
	assert.deepEqual(Object.keys(update.$set), ["editorialDraft"]);
	editable.body = "Changed locally after save";
	assert.notEqual(update.$set.editorialDraft.body, editable.body);
	assert.deepEqual({ ...live, ...update.$set }.body, "Live article");
	assert.equal(update.$inc.revision, 1);
});
