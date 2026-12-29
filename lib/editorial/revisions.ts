export function revisionFilter(id: string, revision: number) {
	return revision === 0
		? { _id: id, $or: [{ revision: 0 }, { revision: { $exists: false } }] }
		: { _id: id, revision };
}
export function validRevision(value: unknown): value is number {
	return Number.isSafeInteger(value) && Number(value) >= 0;
}

/** Draft writes must never include live publication fields. */
export function draftRevisionUpdate<T>(draft: T) {
	return {
		$set: { editorialDraft: structuredClone(draft) },
		$inc: { revision: 1 },
	};
}
