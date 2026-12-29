"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useEditorialDraft } from "./useEditorialDraft";
import MediaPickerModal, { type MediaPickerPhoto } from "./MediaPickerModal";
import type {
	ContentDraft,
	TrailDraft,
	JournalDraft,
	Chapter,
	Kind,
} from "../../lib/editorial/content";
import { moveItem } from "../../lib/series/composition";
import { safeHref } from "../../lib/editorial/markdown";
import MarkdownBody from "../editorial/MarkdownBody";
import type { Photo } from "../../types";
import "./editorial-workbench.css";
import "../../app/journal/[slug]/journal-page.css";
import "../editorial/editorial-photo.css";
export interface Props {
	kind: Kind;
	initial: {
		draft: ContentDraft;
		id: string;
		revision: number;
		status: string;
		photos: (Photo & { _id: string; status: string })[];
		trails: { id: string; name: string }[];
	};
}
type Picker = {
	kind: "cover" | "flat" | "chapter" | "related" | "inline";
	chapter?: number;
};
export default function EditorialWorkbench({ kind, initial }: Props) {
	const editor = useEditorialDraft(kind, initial);
	const { draft, change, busy } = editor;
	const trail = draft as TrailDraft;
	const entry = draft as JournalDraft;
	const [photos, setPhotos] = useState(initial.photos);
	const [picker, setPicker] = useState<Picker | null>(null);
	const [width, setWidth] = useState(1440);
	const [inlineAlt, setInlineAlt] = useState("");
	const [inlineCaption, setInlineCaption] = useState("");
	const body = useRef<HTMLTextAreaElement>(null);
	const photo = (key: string) =>
		photos.find((photo) => photo.id === key || photo._id === key);
	const patchChapter = (index: number, patch: Partial<Chapter>) =>
		change({
			chapters: trail.chapters.map((chapter, i) =>
				i === index ? { ...chapter, ...patch } : chapter,
			),
		});
	const insert = (before: string, after = "") => {
		const start = body.current?.selectionStart ?? entry.body.length;
		const end = body.current?.selectionEnd ?? start;
		change({
			body:
				entry.body.slice(0, start) +
				before +
				entry.body.slice(start, end) +
				after +
				entry.body.slice(end),
		});
		requestAnimationFrame(() => {
			body.current?.focus();
			body.current?.setSelectionRange(
				start + before.length,
				end + before.length,
			);
		});
	};
	const select = (items: MediaPickerPhoto[]) => {
		setPhotos((previous) => [
			...previous,
			...items
				.filter((item) => !previous.some((photo) => photo._id === item._id))
				.map(
					(item) =>
						({
							...item,
							id: item._id,
							databaseId: item._id,
							published: item.status === "PUBLISHED",
						}) as Photo & { _id: string; status: string },
				),
		]);
		const ids = items.map((item) => item._id);
		if (picker.kind === "cover") change({ coverImage: ids[0] ?? "" });
		else if (picker.kind === "flat") change({ photoIds: ids });
		else if (picker.kind === "related") change({ relatedPhotoIds: ids });
		else if (picker.kind === "chapter")
			patchChapter(picker.chapter, {
				photos: items.map(
					(item) =>
						trail.chapters[picker.chapter].photos.find(
							(placement) => placement.photoId === item._id,
						) ?? { photoId: item._id, caption: "", alt: "" },
				),
			});
		else if (items[0]) {
			const alt = (inlineAlt || items[0].alt || "").replace(/[\[\]\n]/g, " ");
			const caption = inlineCaption.replace(/[\n*]/g, " ");
			insert(
				`\n\n![${alt}](photo:${ids[0]})${caption ? `\n*${caption}*` : ""}\n\n`,
			);
		}
		setPicker(null);
	};
	const photoCard = (id: string) => {
		const item = photo(id);
		return item ? (
			<>
				<Image
					src={item.src}
					alt={item.alt || item.title}
					width={item.width || 1000}
					height={item.height || 1000}
					sizes="(max-width:600px) 90vw, 40vw"
				/>
				<p>
					{item.title} · <strong>{item.status.toLowerCase()}</strong>
				</p>
			</>
		) : (
			<p>Missing photograph: {id}</p>
		);
	};
	const order = (ids: string[], update: (ids: string[]) => void) => (
		<div className="editorial-photo-order">
			{ids.map((id, index) => (
				<article key={`${id}-${index}`}>
					{photoCard(id)}
					<button
						type="button"
						aria-label="Move photo earlier"
						onClick={() => update(moveItem(ids, index, index - 1))}
					>
						↑
					</button>
					<button
						type="button"
						aria-label="Move photo later"
						onClick={() => update(moveItem(ids, index, index + 1))}
					>
						↓
					</button>
					<button
						type="button"
						onClick={() => update(ids.filter((_, i) => i !== index))}
					>
						Remove
					</button>
				</article>
			))}
		</div>
	);
	const text = (field: string, label: string, multiline = false) => (
		<label key={field} htmlFor={`editorial-${field}`}>
			{label}
			{multiline ? (
				<textarea
					id={`editorial-${field}`}
					value={String(draft[field] ?? "")}
					onChange={(event) => change({ [field]: event.target.value })}
				/>
			) : (
				<input
					id={`editorial-${field}`}
					value={String(draft[field] ?? "")}
					onChange={(event) => change({ [field]: event.target.value })}
				/>
			)}
		</label>
	);
	return (
		<div className={`editorial-workbench ${kind}`}>
			<header className="studio-masthead">
				<div>
					<Link href={`/admin/${kind}`}>
						← {kind === "trails" ? "Trails" : "Journal"}
					</Link>
					<h1 className="studio-masthead-title">
						{kind === "trails"
							? "Compose the journey."
							: "Make room for the words."}
					</h1>
					<p>
						{editor.status.toLowerCase()} · Revision {editor.revision}. Draft
						saves are separate from the live publication.
					</p>
				</div>
			</header>
			<div className="editorial-controls">
				<button
					type="button"
					disabled={busy}
					onClick={() => editor.act("save")}
				>
					Save draft
				</button>
				<button
					type="button"
					disabled={busy || editor.dirty || !editor.id}
					onClick={() => editor.setPreview(!editor.preview)}
				>
					Preview saved draft
				</button>
				<button
					type="button"
					disabled={busy || editor.dirty || !editor.id || editor.revision < 1}
					onClick={() => editor.act("publish")}
				>
					Publish saved revision
				</button>
				{editor.status === "PUBLISHED" && (
					<button
						type="button"
						disabled={busy || editor.dirty}
						onClick={() => editor.act("unpublish")}
					>
						Unpublish
					</button>
				)}
				<p role="status">
					{editor.dirty ? "Unsaved changes. " : ""}
					{editor.message}
				</p>
			</div>
			{editor.preview && (
				<section>
					<button type="button" onClick={() => setWidth(1440)}>
						Desktop
					</button>
					<button type="button" onClick={() => setWidth(390)}>
						Mobile
					</button>
					<div className="editorial-preview-frame">
						<iframe
							title="Protected saved editorial preview"
							src={`/admin/editorial-preview?kind=${kind}&id=${editor.id}&revision=${editor.revision}`}
							style={{ width }}
						/>
					</div>
				</section>
			)}
			<fieldset disabled={busy}>
				<section>
					<h2>
						{kind === "trails"
							? "Destination and introduction"
							: "Article details"}
					</h2>
					<div className="editorial-fields">
						{text(
							kind === "trails" ? "name" : "title",
							kind === "trails" ? "Destination name" : "Title",
						)}
						{text("slug", "URL slug")}
						{kind === "trails" ? (
							<>
								{text("location", "Location")}
								{text("country", "Country")}
								{text("journeyStart", "Journey start (YYYY-MM-DD)")}
								{text("journeyEnd", "Journey end (YYYY-MM-DD)")}
							</>
						) : null}
						{text(
							"date",
							kind === "trails"
								? "Existing journey date (ISO date, optional)"
								: "Article date (ISO date, optional)",
						)}
					</div>
					{text(
						kind === "trails" ? "shortDescription" : "excerpt",
						kind === "trails" ? "Personal introduction" : "Excerpt",
						true,
					)}
					<p>
						Dates and geographical details are optional. Published URL slugs
						remain fixed.
					</p>
				</section>
				<section>
					<h2>Cover photograph</h2>
					{draft.coverImage && (
						<div className="editorial-cover">{photoCard(draft.coverImage)}</div>
					)}
					<button type="button" onClick={() => setPicker({ kind: "cover" })}>
						Choose cover
					</button>
					<button type="button" onClick={() => change({ coverImage: "" })}>
						Clear explicit cover
					</button>
				</section>
				{kind === "trails" ? (
					<>
						<section>
							<h2>Travel diary</h2>
							{text("diary", "Your observations", true)}
							<h3>Existing photographic sequence</h3>
							<p>
								A flat sequence remains fully supported. Chapters are optional.
							</p>
							<button type="button" onClick={() => setPicker({ kind: "flat" })}>
								Choose photographs
							</button>
							{order(trail.photoIds, (photoIds) => change({ photoIds }))}
						</section>
						<section>
							<h2>Journey chapters</h2>
							<button
								type="button"
								onClick={() =>
									change({
										chapters: [
											...trail.chapters,
											{
												id: crypto.randomUUID(),
												title: "",
												day: "",
												date: "",
												body: "",
												photos: [],
											},
										],
									})
								}
							>
								Add chapter
							</button>
							{trail.chapters.map((chapter, index) => (
								<article
									key={chapter.id}
									className="editorial-chapter"
									draggable
									onDragStart={(event) =>
										event.dataTransfer.setData("text/plain", `chapter:${index}`)
									}
									onDragOver={(event) => event.preventDefault()}
									onDrop={(event) => {
										event.preventDefault();
										const key = event.dataTransfer.getData("text/plain");
										if (key.startsWith("chapter:"))
											change({
												chapters: moveItem(
													trail.chapters,
													Number(key.slice(8)),
													index,
												),
											});
									}}
								>
									<header>
										<h3>Chapter {index + 1}</h3>
										<button
											type="button"
											aria-label={`Move chapter ${index + 1} up`}
											onClick={() =>
												change({
													chapters: moveItem(trail.chapters, index, index - 1),
												})
											}
										>
											↑
										</button>
										<button
											type="button"
											aria-label={`Move chapter ${index + 1} down`}
											onClick={() =>
												change({
													chapters: moveItem(trail.chapters, index, index + 1),
												})
											}
										>
											↓
										</button>
										<button
											type="button"
											onClick={() =>
												change({
													chapters: trail.chapters.filter(
														(_, i) => i !== index,
													),
												})
											}
										>
											Remove chapter
										</button>
									</header>
									<div className="editorial-fields">
										{(["title", "day", "date"] as const).map((field) => (
											<label key={field}>
												{field}
												{field === "day"
													? " (optional)"
													: field === "date"
														? " (YYYY-MM-DD, optional)"
														: ""}
												<input
													value={chapter[field]}
													onChange={(event) =>
														patchChapter(index, { [field]: event.target.value })
													}
												/>
											</label>
										))}
									</div>
									<label>
										Chapter diary
										<textarea
											value={chapter.body}
											onChange={(event) =>
												patchChapter(index, { body: event.target.value })
											}
										/>
									</label>
									<button
										type="button"
										onClick={() =>
											setPicker({ kind: "chapter", chapter: index })
										}
									>
										Choose chapter photographs
									</button>
									{chapter.photos.map((placement, photoIndex) => (
										<div
											className="editorial-placement"
											key={`${placement.photoId}-${photoIndex}`}
										>
											<div>{photoCard(placement.photoId)}</div>
											<div>
												<label>
													Contextual caption
													<input
														value={placement.caption}
														onChange={(event) =>
															patchChapter(index, {
																photos: chapter.photos.map((p, i) =>
																	i === photoIndex
																		? { ...p, caption: event.target.value }
																		: p,
																),
															})
														}
													/>
												</label>
												<label>
													Contextual alternative text
													<input
														value={placement.alt}
														onChange={(event) =>
															patchChapter(index, {
																photos: chapter.photos.map((p, i) =>
																	i === photoIndex
																		? { ...p, alt: event.target.value }
																		: p,
																),
															})
														}
													/>
												</label>
												<button
													type="button"
													aria-label="Move chapter photo earlier"
													onClick={() =>
														patchChapter(index, {
															photos: moveItem(
																chapter.photos,
																photoIndex,
																photoIndex - 1,
															),
														})
													}
												>
													↑
												</button>
												<button
													type="button"
													aria-label="Move chapter photo later"
													onClick={() =>
														patchChapter(index, {
															photos: moveItem(
																chapter.photos,
																photoIndex,
																photoIndex + 1,
															),
														})
													}
												>
													↓
												</button>
												<button
													type="button"
													onClick={() =>
														patchChapter(index, {
															photos: chapter.photos.filter(
																(_, i) => i !== photoIndex,
															),
														})
													}
												>
													Remove
												</button>
											</div>
										</div>
									))}
								</article>
							))}
						</section>
						<section>
							<h2>Practical notes</h2>
							{text("howToGetThere", "Transportation / getting there", true)}
							{text("gettingAround", "Getting around", true)}
							{text("photographyNotes", "Photography notes", true)}
							<label>
								Favourite places (one per line)
								<textarea
									value={trail.favouriteSpots.join("\n")}
									onChange={(event) =>
										change({ favouriteSpots: event.target.value.split("\n") })
									}
								/>
							</label>
							<label>
								Known journey duration in days (optional)
								<input
									type="number"
									min="1"
									value={trail.days ?? ""}
									onChange={(event) =>
										change({
											days: event.target.value
												? Number(event.target.value)
												: null,
										})
									}
								/>
							</label>
						</section>
					</>
				) : (
					<>
						<section className="editorial-writing">
							<h2>The article</h2>
							<fieldset
								className="editorial-markdown-toolbar"
								aria-label="Markdown formatting"
							>
								{[
									{ label: "Heading", before: "\n\n## ", after: "\n\n" },
									{ label: "Quote", before: "\n\n> ", after: "\n\n" },
									{ label: "List", before: "\n\n- ", after: "\n\n" },
									{ label: "Bold", before: "**", after: "**" },
									{ label: "Italic", before: "*", after: "*" },
								].map((tool) => (
									<button
										key={tool.label}
										type="button"
										onClick={() => insert(tool.before, tool.after)}
									>
										{tool.label}
									</button>
								))}
								<button
									type="button"
									onClick={() => {
										const href = window.prompt(
											"Link URL (https, http, mailto or a local path)",
										);
										if (href && safeHref(href) && !href.includes(")"))
											insert("[", `](${href})`);
										else if (href)
											editor.setMessage("Unsupported or unsafe link URL.");
									}}
								>
									Link
								</button>
							</fieldset>
							<label>
								Markdown body
								<textarea
									className="editorial-article-input"
									ref={body}
									value={entry.body}
									onChange={(event) => change({ body: event.target.value })}
								/>
							</label>
							<div className="editorial-fields">
								<label>
									Alternative text for the next inline photograph
									<input
										value={inlineAlt}
										onChange={(event) => setInlineAlt(event.target.value)}
									/>
								</label>
								<label>
									Caption for the next inline photograph
									<input
										value={inlineCaption}
										onChange={(event) => setInlineCaption(event.target.value)}
									/>
								</label>
							</div>
							<button
								type="button"
								onClick={() => setPicker({ kind: "inline" })}
							>
								Insert inline photograph at cursor
							</button>
							<p>
								New inline photographs use stable photo IDs. Existing Markdown
								and image URLs are retained.
							</p>
							<details>
								<summary>Article body preview (safe renderer)</summary>
								<MarkdownBody
									body={entry.body}
									inlinePhotos={photos}
									returnHref={`/journal/${entry.slug}`}
								/>
							</details>
						</section>
						<section>
							<h2>Related content</h2>
							<label>
								Related trail
								<select
									value={entry.relatedTrailId}
									onChange={(event) =>
										change({ relatedTrailId: event.target.value })
									}
								>
									<option value="">None</option>
									{entry.relatedTrailId &&
										!initial.trails.some(
											(trail) => trail.id === entry.relatedTrailId,
										) && (
											<option value={entry.relatedTrailId}>
												Current selection (not in published list)
											</option>
										)}
									{initial.trails.map((trail) => (
										<option key={trail.id} value={trail.id}>
											{trail.name}
										</option>
									))}
								</select>
							</label>
							<button
								type="button"
								onClick={() => setPicker({ kind: "related" })}
							>
								Choose related photographs
							</button>
							{order(entry.relatedPhotoIds, (relatedPhotoIds) =>
								change({ relatedPhotoIds }),
							)}
							<label>
								Tags (comma separated)
								<input
									value={entry.tags.join(", ")}
									onChange={(event) =>
										change({
											tags: event.target.value
												.split(",")
												.map((tag) => tag.trim()),
										})
									}
								/>
							</label>
						</section>
					</>
				)}
			</fieldset>
			{picker && (
				<MediaPickerModal
					isOpen
					multiple={["flat", "chapter", "related"].includes(picker.kind)}
					title="Select reusable photographs (publication requires published media)"
					onClose={() => setPicker(null)}
					onSelect={select}
				/>
			)}
		</div>
	);
}
