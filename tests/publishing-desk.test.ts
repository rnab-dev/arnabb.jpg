import { refuseLegacyPublishing } from "../lib/publication/maintenance";
import mongoose from "mongoose";
import PhotoModel from "../lib/db/models/Photo";
import test from "node:test";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { readFileSync } from "node:fs";
import {
	photoReadiness,
	sameContent,
	previewPath,
} from "../lib/publication/readiness";
import {
	afterPublicationCommit,
	runPublicationWork,
	transactionProtocol,
} from "../lib/publication/coordination";
import { loadDeskRecords, checkReadiness } from "../lib/publication/desk";
import { loadPhotographPreview } from "../lib/publication/previews";
import {
	publishFromDesk,
	discardDraft,
} from "../app/admin/(dashboard)/publishing/actions";
const id = "507f1f77bcf86cd799439011";
test("readiness separates blocking fields from optional metadata recommendations", () => {
	const report = photoReadiness({
		title: "Light",
		slug: "light",
		src: "https://res.cloudinary.com/example/image/upload/light",
		filename: "portfolio/photos/light",
		width: 3000,
		height: 4000,
		year: "2026",
		alt: "",
		location: "",
		category: [],
	});
	assert.deepEqual(report.blockers, []);
	assert.equal(report.recommendations.length, 3);
	assert.ok(
		photoReadiness({ title: "", slug: "../bad", width: 0, height: 0 }).blockers
			.length >= 3,
	);
	assert.equal(
		sameContent({ body: "live", tags: ["a"] }, { tags: ["a"], body: "live" }),
		true,
	);
	assert.equal(sameContent({ body: "live" }, { body: "draft" }), false);
});
test("post-commit revalidation is deduplicated and not emitted after abort", async () => {
	const order: string[] = [];
	await transactionProtocol(
		async (executor) => {
			const result = await executor();
			order.push("commit");
			return result;
		},
		async () => {
			order.push("guard");
		},
		async () => {
			afterPublicationCommit("archive", () => order.push("invalidate"));
			afterPublicationCommit("archive", () => order.push("invalidate"));
			order.push("write");
			return true;
		},
	);
	assert.deepEqual(order, ["guard", "write", "commit", "invalidate"]);
	await assert.rejects(() =>
		transactionProtocol(
			async (executor) => {
				await executor();
				throw new Error("abort");
			},
			async () => {},
			async () => {
				afterPublicationCommit("abort", () =>
					assert.fail("must not invalidate"),
				);
				return true;
			},
		),
	);
});
test("guard failure cannot fall back to an uncoordinated write", async () => {
	let writes = 0;
	await assert.rejects(() =>
		transactionProtocol(
			(executor) => executor(),
			async () => {
				throw new Error("transactions unavailable");
			},
			async () => {
				writes++;
			},
		),
	);
	assert.equal(writes, 0);
});
test("mocked guard write conflict forces dependency validation to retry on the current snapshot", async () => {
	type State = { epoch: number; photo: boolean; parent: boolean };
	let committed: State = { epoch: 0, photo: true, parent: false };
	const local = new AsyncLocalStorage<{
		base: number;
		data: State;
		guarded: boolean;
		changes: Partial<State>;
	}>();
	async function transact<T>(executor: () => Promise<T>) {
		for (let attempt = 0; attempt < 5; attempt++) {
			const context = {
				base: committed.epoch,
				data: { ...committed },
				guarded: false,
				changes: {} as Partial<State>,
			};
			const result = await local.run(context, executor);
			if (context.guarded && context.base !== committed.epoch) continue;
			committed = {
				...committed,
				...context.changes,
				...(context.guarded ? { epoch: committed.epoch + 1 } : {}),
			};
			return result;
		}
		throw new Error("retry exhausted");
	}
	const guard = async () => {
		local.getStore().guarded = true;
	};
	const results = await Promise.all([
		transactionProtocol(transact, guard, async () => {
			const context = local.getStore();
			const eligible = context.data.photo;
			await new Promise((resolve) => setImmediate(resolve));
			if (!eligible) return { error: "photo unpublished" };
			context.changes.parent = true;
			return { changed: true };
		}),
		transactionProtocol(transact, guard, async () => {
			const context = local.getStore();
			const used = context.data.parent;
			await new Promise((resolve) => setImmediate(resolve));
			if (used) return { error: "parent references photo" };
			context.changes.photo = false;
			return { changed: true };
		}),
	]);
	assert.equal(results.filter((result) => "changed" in result).length, 1);
	assert.equal(committed.parent && !committed.photo, false);
});
test("database failure is unavailable, not a successful empty publishing queue", async () => {
	const previous = process.env.MONGODB_URI;
	process.env.MONGODB_URI = "";
	try {
		const result = await loadDeskRecords();
		assert.equal(result.available, false);
		assert.deepEqual(result.items, []);
		assert.deepEqual(result.counts, {});
	} finally {
		if (previous === undefined) delete process.env.MONGODB_URI;
		else process.env.MONGODB_URI = previous;
	}
});
test("all preview families use private dynamic rendering contracts", () => {
	for (const route of [
		"homepage-preview",
		"series-preview",
		"editorial-preview",
		"photo-preview",
	]) {
		const source = readFileSync(`app/admin/${route}/page.tsx`, "utf8");
		assert.match(source, /dynamic\s*=\s*["']force-dynamic["']/);
		assert.match(source, /revalidate\s*=\s*0/);
	}
	assert.match(previewPath("photos", id, 0), /^\/admin\/photo-preview/);
	assert.match(previewPath("projects", id, 3), /revision=3/);
});
test("publication, discard, readiness and photograph preview enforce authentication", async () => {
	for (const action of [
		() => checkReadiness("photos", id),
		() => loadPhotographPreview(id),
		() => publishFromDesk("photos", id, null, "2026-01-01"),
		() => discardDraft("projects", id, 1),
	])
		await assert.rejects(action);
});

test("installed Mongoose propagates the transaction session to dependency queries", () => {
	const previous = mongoose.get("transactionAsyncLocalStorage");
	mongoose.set("transactionAsyncLocalStorage", true);
	try {
		const store = (
			mongoose as unknown as {
				transactionAsyncLocalStorage: AsyncLocalStorage<{ session: unknown }>;
			}
		).transactionAsyncLocalStorage;
		const session = { testOnly: true };
		store.run({ session }, () => {
			const query = PhotoModel.find({ status: "PUBLISHED" }) as unknown as {
				_optionsForExec: () => { session: unknown };
			};
			assert.equal(query._optionsForExec().session, session);
		});
	} finally {
		mongoose.set("transactionAsyncLocalStorage", previous ?? false);
	}
});
test("post-commit invalidation failures do not prevent other routes being refreshed", async () => {
	const events: string[] = [];
	await assert.rejects(
		() =>
			transactionProtocol(
				async (executor) => {
					const result = await executor();
					events.push("commit");
					return result;
				},
				async () => {},
				async () => {
					afterPublicationCommit("one", () => {
						events.push("one");
						throw new Error("refresh failed");
					});
					afterPublicationCommit("two", () => events.push("two"));
					return true;
				},
			),
		/cache refresh failed/,
	);
	assert.deepEqual(events, ["commit", "one", "two"]);
});

test("historical direct-write publishing scripts fail before connecting to storage", () => {
	assert.throws(refuseLegacyPublishing, /disabled/);
	for (const path of [
		"scripts/publish-trail-story.ts",
		"scripts/publish-journal-story.ts",
		"scripts/migrate-photos.ts",
	]) {
		const source = readFileSync(path, "utf8");
		const body = source.slice(source.indexOf("async function main()"));
		assert.ok(
			body.indexOf("refuseLegacyPublishing();") <
				body.indexOf("await connectToDatabase()"),
		);
	}
});

test("application-level publication rejection aborts before commit and cache refresh", async () => {
	let committed = false;
	await assert.rejects(
		() =>
			transactionProtocol(
				async (executor) => {
					const result = await executor();
					committed = true;
					return result;
				},
				async () => {},
				() =>
					runPublicationWork(async () => {
						afterPublicationCommit("rejected", () =>
							assert.fail("must not refresh"),
						);
						return { error: "Missing dependency" };
					}),
			),
		/Missing dependency/,
	);
	assert.equal(committed, false);
});
