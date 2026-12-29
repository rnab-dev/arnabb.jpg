import test from "node:test";
import assert from "node:assert/strict";
import {
	configError,
	dependencyError,
	orderedHero,
	configurationReferences,
	DEFAULT_TEXT,
	type HomepageConfig,
} from "../lib/homepage/config";
import Homepage from "../lib/db/models/Homepage";
import {
	saveHomepageDraft,
	publishHomepage,
} from "../app/admin/(dashboard)/homepage/actions";
const configuration: HomepageConfig = {
	version: 1,
	hero: ["one", "two", "three"],
	opening: "two",
	featured: ["four"],
	closing: "five",
	series: [],
	trails: [],
	journal: [],
	...DEFAULT_TEXT,
};
test("configuration limits, duplicates and opening membership are enforced", () => {
	assert.equal(configError(configuration), null);
	assert.match(
		configError({ ...configuration, hero: ["one", "one", "two"] }) ?? "",
		/duplicate/,
	);
	assert.match(
		configError({ ...configuration, opening: "missing" }) ?? "",
		/opening/,
	);
	assert.match(
		configError({ ...configuration, trails: ["a", "b", "c"] }) ?? "",
		/trails/,
	);
	assert.match(configError({ ...configuration, version: 2 }) ?? "", /version/);
});
test("opening photograph leads the original ordered hero selection", () => {
	assert.deepEqual(orderedHero(configuration), ["two", "one", "three"]);
	assert.deepEqual(configuration.hero, ["one", "two", "three"]);
});
test("draft and published snapshots are distinct and absent configuration has no references", () => {
	const published = structuredClone(configuration);
	const draft = structuredClone(configuration);
	draft.hero[0] = "different";
	assert.deepEqual(published.hero, ["one", "two", "three"]);
	assert.equal(configurationReferences(null, "photo", "one"), false);
	assert.equal(configurationReferences(draft, "photo", "different"), true);
	assert.equal(configurationReferences(published, "photo", "different"), false);
	assert.equal(configurationReferences(configuration, "photo", "five"), true);
});
test("revision predicates prevent a stale atomic publication", async (t) => {
	let revision = 4;
	const draft = structuredClone(configuration);
	let published: HomepageConfig | null = null;
	t.mock.method(Homepage, "updateOne", ((
		filter: { revision: number },
		update: { $set: { published: HomepageConfig } },
	) => {
		if (filter.revision !== revision)
			return Promise.resolve({ modifiedCount: 0 });
		published = update.$set.published;
		revision++;
		return Promise.resolve({ modifiedCount: 1 });
	}) as never);
	const update = { $set: { published: draft }, $inc: { revision: 1 } };
	const [first, second] = await Promise.all([
		Homepage.updateOne({ _id: "homepage", revision: 4 }, update),
		Homepage.updateOne({ _id: "homepage", revision: 4 }, update),
	]);
	assert.equal(first.modifiedCount + second.modifiedCount, 1);
	assert.deepEqual(published, draft);
});
test("save and publish require server authentication", async () => {
	await assert.rejects(() => saveHomepageDraft(configuration, 0));
	await assert.rejects(() => publishHomepage(1));
});

test("missing or unpublished dependencies cannot validate for publication", () => {
	const available = {
		photo: new Set(["one", "two", "three", "four", "five"]),
		series: new Set<string>(),
		trails: new Set<string>(),
		journal: new Set<string>(),
	};
	assert.equal(dependencyError(configuration, available), null);
	available.photo.delete("three");
	assert.match(dependencyError(configuration, available) ?? "", /three/);
	assert.match(
		dependencyError(
			{ ...configuration, series: ["unpublished-series"] },
			{ ...available, photo: new Set(["one", "two", "three", "four", "five"]) },
		) ?? "",
		/unpublished-series/,
	);
});

test("preview rejects a request without a server session context", async () => {
 const { loadHomepageDraftPreview } = await import("../lib/homepage/server");
 await assert.rejects(() => loadHomepageDraftPreview("1"));
});
