"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import MediaPickerModal, {
	type MediaPickerPhoto,
} from "../../../../components/admin/MediaPickerModal";
import { StoryBlockRenderer } from "../../../work/[slug]/ProjectDetailClient";
import {
	BLOCK_TYPES,
	moveItem,
	type SeriesDraft,
	type SeriesBlock,
	type BlockType,
} from "../../../../lib/series/composition";
import { presentBlock } from "../../../../lib/series/presentation";
import {
	createProjectAction,
	updateProjectAction,
	publishSeriesAction,
	unpublishSeriesAction,
} from "./actions";
import type { Photo } from "../../../../types";
import "./series-builder.css";
const EMPTY: SeriesDraft = {
	version: 1,
	title: "",
	slug: "",
	label: "",
	description: "",
	year: "",
	category: "",
	location: "",
	tags: [],
	theme: "ivory",
	primary: "",
	secondaries: [],
	storyBlocks: [],
};
type AvailablePhoto = Photo & { _id: string; status: string };
type Picker = {
	kind: "primary" | "secondaries" | "block";
	index?: number;
	slot?: string;
	multiple: boolean;
};
export default function ProjectEditorClient({
	initialDraft = EMPTY,
	initialId = "",
	initialRevision = 0,
	initialPhotos = [],
	initialStatus = "DRAFT",
}: {
	initialDraft?: SeriesDraft;
	initialId?: string;
	initialRevision?: number;
	initialPhotos?: AvailablePhoto[];
	initialStatus?: string;
}) {
	const [draft, setDraft] = useState(initialDraft);
	const [id, setId] = useState(initialId);
	const [revision, setRevision] = useState(initialRevision);
	const [photos, setPhotos] = useState(initialPhotos);
	const [status, setStatus] = useState(initialStatus);
	const [picker, setPicker] = useState<Picker | null>(null);
	const [dirty, setDirty] = useState(false);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [preview, setPreview] = useState(false);
	const [width, setWidth] = useState(1440);
	const change = (patch: Partial<SeriesDraft>) => {
		setDraft((previous) => ({ ...previous, ...patch }));
		setDirty(true);
		setPreview(false);
	};
	useEffect(() => {
		if (!dirty) return;
		const unload = (event: BeforeUnloadEvent) => event.preventDefault();
		const leave = (event: MouseEvent) => {
			if (
				(event.target as HTMLElement).closest("a[href]") &&
				!window.confirm("Discard unsaved series changes?")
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
	const photo = (key: string) =>
		photos.find((photo) => photo._id === key || photo.slug === key);
	const updateBlock = (index: number, patch: Partial<SeriesBlock>) =>
		change({
			storyBlocks: draft.storyBlocks.map((block, i) =>
				i === index ? { ...block, ...patch } : block,
			),
		});
	const select = (selected: MediaPickerPhoto[]) => {
		setPhotos((previous) => [
			...previous,
			...selected
				.filter((item) => !previous.some((photo) => photo._id === item._id))
				.map(
					(item) =>
						({
							...item,
							id: item._id,
							published: item.status === "PUBLISHED",
						}) as AvailablePhoto,
				),
		]);
		const keys = selected.map((item) => item._id);
		if (picker.kind === "primary") change({ primary: keys[0] ?? "" });
		else if (picker.kind === "secondaries")
			change({ secondaries: keys.slice(0, 2) });
		else
			updateBlock(picker.index, {
				[picker.slot]: picker.multiple ? keys.slice(0, 2) : (keys[0] ?? ""),
			});
		setPicker(null);
	};
	const add = (type: BlockType) => {
		const block: SeriesBlock = type.startsWith("asymmetric")
			? { type, dominant: "", supporting: "" }
			: type === "supporting-sequence"
				? { type, images: [] }
				: {
						type,
						image: "",
						...(type.startsWith("image-text") ? { text: "" } : {}),
					};
		change({ storyBlocks: [...draft.storyBlocks, block] });
	};
	const action = async (kind: "save" | "publish" | "unpublish") => {
		if (
			kind !== "save" &&
			!window.confirm(
				`${kind === "publish" ? "Publish the saved composition" : "Unpublish this series"}?`,
			)
		)
			return;
		setBusy(true);
		setMessage("");
		try {
			const result =
				kind === "publish"
					? await publishSeriesAction(id, revision)
					: kind === "unpublish"
						? await unpublishSeriesAction(id, revision)
						: id
							? await updateProjectAction(id, draft, revision)
							: await createProjectAction(draft);
			if (result.error) setMessage(result.error);
			else {
				if ("id" in result && typeof result.id === "string") {
					setId(result.id);
					history.replaceState(
						history.state,
						"",
						`/admin/projects/${result.id}`,
					);
				}
				setRevision(result.revision);
				setDirty(false);
				if (kind !== "save")
					setStatus(kind === "publish" ? "PUBLISHED" : "DRAFT");
				setMessage(
					kind === "save"
						? "Draft saved. Live exhibition unchanged."
						: kind === "publish"
							? "Exhibition published."
							: "Exhibition unpublished.",
				);
				setPreview(false);
			}
		} catch {
			setMessage(
				"Operation failed or outcome is uncertain. Reload before retrying.",
			);
		} finally {
			setBusy(false);
		}
	};
	const thumbnail = (key: string) => {
		const item = photo(key);
		return item ? (
			<>
				<Image
					src={item.src}
					alt={item.alt || item.title}
					width={item.width || 1000}
					height={item.height || 1000}
					sizes="35vw"
				/>
				<p>
					{item.title} · <strong>{item.status.toLowerCase()}</strong>
					{item.shortCaption ? ` · ${item.shortCaption}` : ""}
				</p>
			</>
		) : (
			<p>{key ? `Missing photograph: ${key}` : "Choose a photograph"}</p>
		);
	};
	return (
		<div className="series-builder">
			<header className="studio-masthead">
				<div>
					<Link href="/admin/projects">← Series</Link>
					<h1 className="studio-masthead-title">Compose an exhibition.</h1>
					<p>
						Live status: {status.toLowerCase()} · Revision {revision}. Draft
						saves are separate from publication.
					</p>
				</div>
			</header>
			<div className="series-actions">
				<button disabled={busy} type="button" onClick={() => action("save")}>
					Save draft
				</button>
				<button
					disabled={busy || dirty || !id}
					type="button"
					onClick={() => setPreview(!preview)}
				>
					Preview saved draft
				</button>
				<button
					disabled={busy || dirty || !id || revision === 0}
					type="button"
					onClick={() => action("publish")}
				>
					Publish saved revision
				</button>
				{status === "PUBLISHED" && (
					<button
						disabled={busy || dirty}
						type="button"
						onClick={() => action("unpublish")}
					>
						Unpublish
					</button>
				)}
				<span role="status">
					{dirty ? "Unsaved changes. " : ""}
					{message}
				</span>
			</div>
			{preview && (
				<section>
					<h2>Protected exhibition preview</h2>
					<button type="button" onClick={() => setWidth(1440)}>
						Desktop
					</button>
					<button type="button" onClick={() => setWidth(390)}>
						Mobile
					</button>
					<div className="series-frame">
						<iframe
							title="Saved series preview"
							src={`/admin/series-preview?id=${id}&revision=${revision}`}
							style={{ width }}
						/>
					</div>
				</section>
			)}
			<fieldset disabled={busy}>
				<section>
					<h2>Series identity</h2>
					<div className="series-fields">
						{(
							[
								"title",
								"slug",
								"label",
								"year",
								"category",
								"location",
							] as const
						).map((key) => (
							<label key={key}>
								{key}
								<input
									value={draft[key]}
									onChange={(event) => change({ [key]: event.target.value })}
								/>
							</label>
						))}
						<label>
							Tags
							<input
								value={draft.tags.join(", ")}
								onChange={(event) =>
									change({
										tags: event.target.value
											.split(",")
											.map((tag) => tag.trim()),
									})
								}
							/>
						</label>
						<label>
							Theme
							<select
								value={draft.theme}
								onChange={(event) =>
									change({ theme: event.target.value as SeriesDraft["theme"] })
								}
							>
								{["ivory", "gray", "black", "ochre"].map((theme) => (
									<option key={theme}>{theme}</option>
								))}
							</select>
						</label>
						<label className="series-statement">
							Description
							<textarea
								value={draft.description}
								onChange={(event) =>
									change({ description: event.target.value })
								}
							/>
						</label>
					</div>
					<p>
						Published and legacy URL slugs remain fixed. No metadata is
						inferred.
					</p>
				</section>
				<section>
					<h2>Primary / cover photograph</h2>
					<p>
						The primary photograph remains the cover, preserving the current
						exhibition design.
					</p>
					<div className="series-cover">{thumbnail(draft.primary)}</div>
					<button
						type="button"
						onClick={() => setPicker({ kind: "primary", multiple: false })}
					>
						Choose primary / cover
					</button>
					<button type="button" onClick={() => change({ primary: "" })}>
						Remove from draft
					</button>
					<h3>Supporting photographs · up to two</h3>
					<button
						type="button"
						onClick={() => setPicker({ kind: "secondaries", multiple: true })}
					>
						Choose supporting photographs
					</button>
					<div className="series-support">
						{draft.secondaries.map((key, index) => (
							<article key={`${key}-${index}`}>
								{thumbnail(key)}
								<button
									type="button"
									aria-label="Move supporting photograph earlier"
									onClick={() =>
										change({
											secondaries: moveItem(
												draft.secondaries,
												index,
												index - 1,
											),
										})
									}
								>
									↑
								</button>
								<button
									type="button"
									aria-label="Move supporting photograph later"
									onClick={() =>
										change({
											secondaries: moveItem(
												draft.secondaries,
												index,
												index + 1,
											),
										})
									}
								>
									↓
								</button>
								<button
									type="button"
									onClick={() =>
										change({
											secondaries: draft.secondaries.filter(
												(_, i) => i !== index,
											),
										})
									}
								>
									Remove
								</button>
							</article>
						))}
					</div>
				</section>
				<section>
					<h2>Photographic sequence</h2>
					<p>
						Seven established layouts. Supporting sequences show up to two
						photographs; add another block to continue.
					</p>
					<label>
						Add a layout
						<select
							value=""
							onChange={(event) => {
								if (event.target.value) add(event.target.value as BlockType);
							}}
						>
							<option value="">Choose layout…</option>
							{BLOCK_TYPES.map((type) => (
								<option key={type}>{type}</option>
							))}
						</select>
					</label>
					{draft.storyBlocks.map((block, index) => {
						const resolved = presentBlock(block, photos);
						const slots = block.type.startsWith("asymmetric")
							? ["dominant", "supporting"]
							: block.type === "supporting-sequence"
								? ["images"]
								: ["image"];
						return (
							<article
								className="series-block-editor"
								key={index}
								draggable
								onDragStart={(event) =>
									event.dataTransfer.setData(
										"text/plain",
										`series-block:${index}`,
									)
								}
								onDragOver={(event) => event.preventDefault()}
								onDrop={(event) => {
									event.preventDefault();
									const value = event.dataTransfer.getData("text/plain");
									if (value.startsWith("series-block:"))
										change({
											storyBlocks: moveItem(
												draft.storyBlocks,
												Number(value.split(":")[1]),
												index,
											),
										});
								}}
							>
								<header>
									<h3>
										{String(index + 1).padStart(2, "0")} / {block.type}
									</h3>
									<button
										type="button"
										onClick={() =>
											change({
												storyBlocks: moveItem(
													draft.storyBlocks,
													index,
													index - 1,
												),
											})
										}
										aria-label={`Move block ${index + 1} up`}
									>
										↑
									</button>
									<button
										type="button"
										onClick={() =>
											change({
												storyBlocks: moveItem(
													draft.storyBlocks,
													index,
													index + 1,
												),
											})
										}
										aria-label={`Move block ${index + 1} down`}
									>
										↓
									</button>
									<button
										type="button"
										onClick={() =>
											change({
												storyBlocks: draft.storyBlocks.filter(
													(_, i) => i !== index,
												),
											})
										}
									>
										Remove block
									</button>
								</header>
								<div className="series-block-preview">
									{resolved ? (
										<StoryBlockRenderer block={resolved} />
									) : (
										<p>Choose the photographs to see this layout.</p>
									)}
								</div>
								{slots.map((slot) => (
									<div key={slot}>
										<button
											type="button"
											onClick={() =>
												setPicker({
													kind: "block",
													index,
													slot,
													multiple: slot === "images",
												})
											}
										>
											Choose {slot}
										</button>
										{(slot === "images"
											? (block.images ?? [])
											: [block[slot] as string]
										)
											.filter(Boolean)
											.map((key, order) => (
												<div
													className="series-reference"
													key={`${key}-${order}`}
												>
													<span>
														{photo(key)?.title ?? key} ·{" "}
														{photo(key)?.status ?? "missing"}
													</span>
													<button
														type="button"
														onClick={() =>
															slot === "images"
																? updateBlock(index, {
																		images: moveItem(
																			block.images,
																			order,
																			order - 1,
																		),
																	})
																: updateBlock(index, { [slot]: "" })
														}
													>
														{slot === "images" ? "Move earlier" : "Clear"}
													</button>
													{slot === "images" && (
														<>
															<button
																type="button"
																onClick={() =>
																	updateBlock(index, {
																		images: moveItem(
																			block.images,
																			order,
																			order + 1,
																		),
																	})
																}
															>
																Move later
															</button>
															<button
																type="button"
																onClick={() =>
																	updateBlock(index, {
																		images: block.images.filter(
																			(_, i) => i !== order,
																		),
																	})
																}
															>
																Remove
															</button>
														</>
													)}
												</div>
											))}
									</div>
								))}
								{block.type.startsWith("image-text") && (
									<label>
										Contextual editorial text
										<textarea
											value={block.text ?? ""}
											onChange={(event) =>
												updateBlock(index, { text: event.target.value })
											}
										/>
									</label>
								)}
							</article>
						);
					})}
				</section>
			</fieldset>
			{picker && (
				<MediaPickerModal
					isOpen
					multiple={picker.multiple}
					title="Choose reusable photographs (published media required for publication)"
					onClose={() => setPicker(null)}
					onSelect={select}
				/>
			)}
		</div>
	);
}
