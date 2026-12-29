"use server";
import { requireAdmin } from "../../../../lib/auth/session";
import { saveContentDraft } from "../../../../lib/editorial/workflow";
export async function createJournalAction(data: unknown) {
	return saveContentDraft("journal", "", data, 0);
}
export async function updateJournalAction(
	id: string,
	data: unknown,
	revision?: number,
) {
	return saveContentDraft("journal", id, data, revision);
}
export async function deleteJournalAction(_id: string) {
	await requireAdmin();
	return {
		error: "Deletion is disabled. Use the validated unpublish control.",
	};
}
