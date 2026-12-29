"use client";
import { useEffect, useState } from "react";
import {
	saveEditorialAction,
	publishEditorialAction,
	unpublishEditorialAction,
} from "../../app/admin/editorial-actions";
import type { ContentDraft, Kind } from "../../lib/editorial/content";
export function useEditorialDraft(
	kind: Kind,
	initial: {
		draft: ContentDraft;
		id: string;
		revision: number;
		status: string;
	},
) {
	const [draft, setDraft] = useState(initial.draft);
	const [id, setId] = useState(initial.id);
	const [revision, setRevision] = useState(initial.revision);
	const [status, setStatus] = useState(initial.status);
	const [dirty, setDirty] = useState(false);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [preview, setPreview] = useState(false);
	useEffect(() => {
		if (!dirty) return;
		const unload = (event: BeforeUnloadEvent) => event.preventDefault();
		const leave = (event: MouseEvent) => {
			if (
				(event.target as HTMLElement).closest("a[href]") &&
				!window.confirm("Discard unsaved editorial changes?")
			)
				event.preventDefault();
		};
		window.addEventListener("beforeunload", unload);
		document.addEventListener("click", leave, true);
		return () => {
			window.removeEventListener("beforeunload", unload);
			document.removeEventListener("click", leave, true);
		};
	}, [dirty]);
	const change = (patch: Partial<ContentDraft>) => {
		setDraft((previous) => ({ ...previous, ...patch }) as ContentDraft);
		setDirty(true);
		setPreview(false);
	};
	const act = async (operation: "save" | "publish" | "unpublish") => {
		if (
			operation !== "save" &&
			!window.confirm(
				`${operation === "publish" ? "Publish the saved editorial revision" : "Unpublish this content"}?`,
			)
		)
			return;
		setBusy(true);
		setMessage("");
		try {
			const result =
				operation === "save"
					? await saveEditorialAction(kind, id, draft, revision)
					: operation === "publish"
						? await publishEditorialAction(kind, id, revision)
						: await unpublishEditorialAction(kind, id, revision);
			if (result.error) setMessage(result.error);
			else {
				if ("id" in result && typeof result.id === "string") {
					setId(result.id);
					history.replaceState(
						history.state,
						"",
						`/admin/${kind}/${result.id}`,
					);
				}
				setRevision(result.revision);
				if (operation !== "save")
					setStatus(operation === "publish" ? "PUBLISHED" : "DRAFT");
				setDirty(false);
				setPreview(false);
				setMessage(
					operation === "save"
						? "Draft saved. Live publication unchanged."
						: operation === "publish"
							? "Published."
							: "Unpublished.",
				);
			}
		} catch {
			setMessage(
				"Operation failed or outcome is uncertain. Reload before retrying.",
			);
		} finally {
			setBusy(false);
		}
	};
	return {
		draft,
		change,
		id,
		revision,
		status,
		dirty,
		busy,
		message,
		setMessage,
		preview,
		setPreview,
		act,
	};
}
