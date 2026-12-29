import { AsyncLocalStorage } from "node:async_hooks";
import mongoose from "mongoose";
import PublicationGate from "../db/models/PublicationGate";
import { connectToDatabase } from "../db/mongoose";
interface Scope {
	after: Map<string, () => void>;
}
const scope = new AsyncLocalStorage<Scope>();
export class PostCommitInvalidationError extends Error {}
class PublicationRejected extends Error {
	constructor(
		readonly result: unknown,
		message: string,
	) {
		super(message);
	}
}
export async function runPublicationWork<T>(work: () => Promise<T>) {
	const result = await work();
	if (
		result &&
		typeof result === "object" &&
		"error" in result &&
		typeof result.error === "string" &&
		result.error
	)
		throw new PublicationRejected(result, result.error);
	return result;
}

/** Invalidation is queued per transaction attempt, then emitted only after commit. */
export function afterPublicationCommit(key: string, callback: () => void) {
	const current = scope.getStore();
	if (current) current.after.set(key, callback);
	else callback();
}
export async function transactionProtocol<T>(
	transact: (executor: () => Promise<T>) => Promise<T>,
	writeGuard: () => Promise<void>,
	work: () => Promise<T>,
) {
	let final: Scope | undefined;
	const result = await transact(async () => {
		const attempt: Scope = { after: new Map() };
		return scope.run(attempt, async () => {
			await writeGuard();
			const value = await work();
			final = attempt;
			return value;
		});
	});
	let refreshFailed = false;
	for (const callback of final?.after.values() ?? []) {
		try {
			callback();
		} catch {
			refreshFailed = true;
		}
	}
	if (refreshFailed)
		throw new PostCommitInvalidationError(
			"Content committed; public cache refresh failed.",
		);
	return result;
}
/** Every conflicting public mutation writes one shared document before reading dependencies. */
export async function coordinatePublication<T>(work: () => Promise<T>): Promise<
	| T
	| {
			error: string;
			revision?: never;
			count?: never;
			success?: never;
			id?: never;
			updatedAt?: never;
	  }
> {
	if (scope.getStore()) return work();
	try {
		await connectToDatabase();
		mongoose.set("transactionAsyncLocalStorage", true);
		const options: import("mongodb").TransactionOptions & {
			timeoutMS: number;
		} = {
			readConcern: { level: "snapshot" },
			writeConcern: { w: "majority" },
			readPreference: "primary",
			maxCommitTimeMS: 5000,
			timeoutMS: 20000,
		};
		return await transactionProtocol(
			(executor) => mongoose.connection.transaction(executor, options),
			async () => {
				await PublicationGate.updateOne(
					{ _id: "publication" },
					{ $inc: { epoch: 1 } },
					{ upsert: true, maxTimeMS: 5000 },
				);
			},
			() => runPublicationWork(work),
		);
	} catch (error) {
		if (error instanceof PublicationRejected) return error.result as T;
		if (error instanceof PostCommitInvalidationError)
			return {
				error:
					"Content was committed, but some public views could not be refreshed. Reload to confirm the current revision and use Refresh public views.",
			};
		return {
			error:
				"Publication could not be safely completed. Reload to verify the current revision before retrying. Persistent failures require administrator review of database transaction and coordination support.",
		};
	}
}
