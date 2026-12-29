"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
	updatePhotoAction,
	getPhotoReferencesAction,
	type PhotoReference,
} from "../../app/admin/(dashboard)/photos/actions";
import type { LibraryPhoto } from "./MediaBrowser";
export default function MediaInspector({
	photo,
	onClose,
	onSaved,
	onNavigate,
}: {
	photo: LibraryPhoto;
	onClose: () => void;
	onSaved: () => void;
	onNavigate: (direction: number) => void;
}) {
	const [draft, setDraft] = useState({
		...photo,
		category: photo.category.join(", "),
		tags: (photo.tags ?? []).join(", "),
	});
	const [dirty, setDirty] = useState(false);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [refs, setRefs] = useState<PhotoReference[] | null>(null);
	const [referenceError, setReferenceError] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		dialog.current?.showModal();
	}, []);
	useEffect(() => {
		setDraft({
			...photo,
			category: photo.category.join(", "),
			tags: (photo.tags ?? []).join(", "),
		});
		setDirty(false);
		setMessage("");
		setRefs(null);
		setReferenceError(false);
		let active = true;
		getPhotoReferencesAction(photo._id)
			.then((data) => {
				if (active) setRefs(data);
			})
			.catch(() => {
				if (active) setReferenceError(true);
			});
		return () => {
			active = false;
		};
	}, [photo]);
	useEffect(() => {
		if (!dirty) return;
		const protect = (event: BeforeUnloadEvent) => {
			event.preventDefault();
		};
		window.addEventListener("beforeunload", protect);
		return () => window.removeEventListener("beforeunload", protect);
	}, [dirty]);
	const discard = () =>
		!dirty || window.confirm("Discard unsaved metadata changes?");
	const close = () => {
		if (!busy && discard()) onClose();
	};
	const save = async (event: React.FormEvent) => {
		event.preventDefault();
		setBusy(true);
		setMessage("");
		try {
			const split = (value: string) =>
				value
					.split(",")
					.map((item) => item.trim())
					.filter(Boolean);
			const result = await updatePhotoAction(photo._id, {
				...draft,
				category: split(draft.category),
				tags: split(draft.tags),
			});
			if (result.error) setMessage(result.error);
			else {
				setDirty(false);
        if(result.updatedAt) setDraft(previous=>({...previous,updatedAt:result.updatedAt}));
				setMessage("Metadata saved.");
				onSaved();
			}
		} catch {
			setMessage(
				"Save failed. Your edits are retained here; reload before retrying if the result is uncertain.",
			);
		} finally {
			setBusy(false);
		}
	};
	return (
		<dialog
			ref={dialog}
			className="media-inspector"
			aria-label={`Inspect ${photo.title}`}
			onCancel={(event) => {
				event.preventDefault();
				close();
			}}
		>
			<header>
				<div>
					<strong>{photo.title}</strong>
					<p>
						{photo.width} × {photo.height} · {photo.orientation}
					</p>
				</div>
				<button type="button" disabled={busy} onClick={close}>
					Close ×
				</button>
			</header>
			<div className="media-inspector-body">
				<section>
					<Image
						src={photo.src}
						alt={photo.alt || photo.title}
						width={photo.width || 1000}
						height={photo.height || 1000}
						sizes="(max-width:768px) 90vw, 55vw"
					/>
					<div className="media-toolbar">
						<button
							type="button"
							disabled={busy}
							onClick={() => {
								if (discard()) onNavigate(-1);
							}}
						>
							← Previous
						</button>
						<button
							type="button"
							disabled={busy}
							onClick={() => {
								if (discard()) onNavigate(1);
							}}
						>
							Next →
						</button>
					</div>
					<h3>Where this photograph is used</h3>
					{referenceError ? (
						<p>References unavailable. Try reopening the inspector.</p>
					) : refs === null ? (
						<p>Checking references…</p>
					) : refs.length === 0 ? (
						<p>No known references.</p>
					) : (
						<ul>
							{refs.map((ref, index) => {
								const path =
									ref.type === "PROJECT"
										? `/admin/projects/${ref.id}`
										: ref.type === "TRAIL"
											? `/admin/trails/${ref.id}`
											: ref.type === "JOURNAL"
												? `/admin/journal/${ref.id}`
												: null;
								return (
									<li key={`${ref.type}-${ref.id}-${index}`}>
										{path ? (
											<Link
												href={path}
												onClick={(event) => {
													if (!discard()) event.preventDefault();
												}}
											>
												{ref.title} ↗
											</Link>
										) : (
											ref.title
										)}
										<small> · {ref.type.toLowerCase()}{ref.roles?.length ? ` / ${ref.roles.join(", ")}` : ""}</small>
									</li>
								);
							})}
						</ul>
					)}
				</section>
				<form onSubmit={save}>
					<p>
						Published slugs are fixed. Original assets cannot be replaced or
						permanently deleted.
					</p>
					<fieldset disabled={busy}>
						{[
							"title",
							"slug",
							"alt",
							"shortCaption",
							"description",
							"category",
							"tags",
							"location",
							"country",
							"year",
							"sortOrder",
							"photographerNote",
						].map((field) => (
							<label key={field} htmlFor={`inspect-${field}`}>
								{{
									alt: "Alternative text",
									shortCaption: "Short caption",
									sortOrder: "Editorial order",
									photographerNote: "Photographer note",
								}[field] ?? field}
								{["description", "photographerNote"].includes(field) ? (
									<textarea
										id={`inspect-${field}`}
										value={String(draft[field] ?? "")}
										onChange={(event) => {
											setDraft({ ...draft, [field]: event.target.value });
											setDirty(true);
										}}
									/>
								) : (
									<input
										id={`inspect-${field}`}
										required={field === "title" || field === "slug"}
										type={field === "sortOrder" ? "number" : "text"}
										value={String(draft[field] ?? "")}
										onChange={(event) => {
											setDraft({ ...draft, [field]: event.target.value });
											setDirty(true);
										}}
									/>
								)}
							</label>
						))}
						<label>
							Featured
							<input
								type="checkbox"
								checked={Boolean(draft.featured)}
								onChange={(event) => {
									setDraft({ ...draft, featured: event.target.checked });
									setDirty(true);
								}}
							/>
						</label>
						<label>
							Publication status
							<select
								value={draft.status}
								onChange={(event) => {
									setDraft({ ...draft, status: event.target.value });
									setDirty(true);
								}}
							>
								{["DRAFT", "PUBLISHED", "ARCHIVED"].map((status) => (
									<option key={status}>{status}</option>
								))}
							</select>
						</label>
						<button type="submit" className="studio-button primary">
							{busy ? "Saving…" : "Save metadata"}
						</button>
					</fieldset>
					<p role="status">
						{message}
						{dirty ? " Unsaved changes." : ""}
					</p>
				</form>
			</div>
		</dialog>
	);
}
