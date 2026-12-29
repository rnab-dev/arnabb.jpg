"use server";
import { requireAdmin } from "../../../../lib/auth/session";
import { saveContentDraft } from "../../../../lib/editorial/workflow";
export async function createTrailAction(data: unknown) {
	return saveContentDraft("trails", "", data, 0);
}
export async function updateTrailAction(
	id: string,
	data: unknown,
	revision?: number,
) {
	return saveContentDraft("trails", id, data, revision);
}
export async function deleteTrailAction(_id: string) {
	await requireAdmin();
	return {
		error: "Deletion is disabled. Use the validated unpublish control.",
	};
}
