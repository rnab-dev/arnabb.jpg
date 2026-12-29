"use server";
import {
	saveContentDraft,
	publishContent,
	unpublishContent,
} from "../../lib/editorial/workflow";
import type { Kind } from "../../lib/editorial/content";
export async function saveEditorialAction(
	kind: Kind,
	id: string,
	data: unknown,
	revision: number,
) {
	return saveContentDraft(kind, id, data, revision);
}
export async function publishEditorialAction(
	kind: Kind,
	id: string,
	revision: number,
) {
	return publishContent(kind, id, revision);
}
export async function unpublishEditorialAction(
	kind: Kind,
	id: string,
	revision: number,
) {
	return unpublishContent(kind, id, revision);
}
