"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
	browseLibraryAction,
	libraryFacetsAction,
	resolveLibrarySelectionAction,
	bulkMetadataAction,
} from "../../app/admin/(dashboard)/photos/actions";
import type { LibraryOptions } from "../../lib/media/library";
import MediaInspector from "./MediaInspector";
import BatchUpload from "./BatchUpload";
import "./media-library.css";
export interface LibraryPhoto {
	_id: string;
	src: string;
	width: number;
	height: number;
	title: string;
	slug: string;
	filename: string;
	status: string;
	featured: boolean;
	orientation: string;
	category: string[];
	tags: string[];
	year: string;
	alt: string;
	[key: string]: unknown;
}
export default function MediaBrowser({
	onSelect,
	initialSelectedIds = [],
	multiple = true,
	publishedOnly = false,
}: {
	onSelect?: (photos: LibraryPhoto[]) => void;
	initialSelectedIds?: string[];
	multiple?: boolean;
	publishedOnly?: boolean;
}) {
	const [options, setOptions] = useState<LibraryOptions>({
		page: 1,
		status: publishedOnly ? "PUBLISHED" : "ALL",
	});
	const [result, setResult] = useState<{
		photos: LibraryPhoto[];
		total: number;
		available: boolean;
	}>({ photos: [], total: 0, available: true });
	const [facets, setFacets] = useState<Record<string, string[]>>({});
	const [selected, setSelected] = useState<string[]>(initialSelectedIds);
	const [loading, setLoading] = useState(true);
	const [view, setView] = useState("grid");
	const [dense, setDense] = useState(false);
	const [revision, refresh] = useState(0);
	const [inspect, setInspect] = useState<LibraryPhoto | null>(null);
	const [message, setMessage] = useState("");
	const [busy, setBusy] = useState(false);
	const [upload, setUpload] = useState(false);
	const [bulk, setBulk] = useState({
		category: "",
		addTags: "",
		removeTags: "",
		featured: "",
		archive: false,
	});
	const generation = useRef(0);
	useEffect(() => {
		libraryFacetsAction()
			.then(setFacets)
			.catch(() => {});
	}, [revision]);
	useEffect(() => {
		const current = ++generation.current;
		setLoading(true);
		const timer = setTimeout(() => {
			browseLibraryAction(options)
				.then((data) => {
					if (current === generation.current) setResult(data);
				})
				.catch(() => {
					if (current === generation.current)
						setResult({ photos: [], total: 0, available: false });
				})
				.finally(() => {
					if (current === generation.current) setLoading(false);
				});
		}, 200);
		return () => {
			clearTimeout(timer);
		};
	}, [options, revision]);
	const filter = (key: string, value: string) =>
		setOptions((prev) => ({ ...prev, [key]: value, page: 1 }));
	const toggle = (id: string) =>
		setSelected((prev) =>
			multiple
				? prev.includes(id)
					? prev.filter((value) => value !== id)
					: prev.length < 100
						? [...prev, id]
						: prev
				: [id],
		);
	const confirm = async () => {
		setBusy(true);
		try {
			const photos = await resolveLibrarySelectionAction(selected);
			if (
				photos.length !== selected.length ||
				(publishedOnly && photos.some((p) => p.status !== "PUBLISHED"))
			)
				throw new Error("Selection changed. Check photograph eligibility.");
			onSelect?.(selected.map((id) => photos.find((p) => p._id === id)));
		} catch (error) {
			setMessage(
				error instanceof Error ? error.message : "Selection unavailable",
			);
		} finally {
			setBusy(false);
		}
	};
	const applyBulk = async () => {
		if (!window.confirm(`Apply changes to ${selected.length} photographs?`))
			return;
		setBusy(true);
		try {
			const split = (value: string) =>
				value
					.split(",")
					.map((v) => v.trim())
					.filter(Boolean);
			const response = await bulkMetadataAction(selected, {
				...(bulk.category.trim() ? { category: split(bulk.category) } : {}),
				addTags: split(bulk.addTags),
				removeTags: split(bulk.removeTags),
				...(bulk.featured ? { featured: bulk.featured === "yes" } : {}),
				archive: bulk.archive,
			});
			setMessage(
				response.error ??
					`${response.results.filter((item) => !item.error).length} saved. ${response.results
						.filter((item) => item.error)
						.map((item) => `${item.id}: ${item.error}`)
						.join(" ")}`,
			);
			refresh((v) => v + 1);
		} catch {
			setMessage(
				"Operation interrupted. Reload to check saved records before retrying.",
			);
		} finally {
			setBusy(false);
		}
	};
	return (
		<section
			className={`media-workspace ${dense ? "is-dense" : ""}`}
			aria-label="Media library"
		>
			{!onSelect && (
				<div className="media-top">
					<button
						type="button"
						className="studio-button primary"
						onClick={() => { if (!upload || window.confirm("Close the upload queue? Unsaved files and retry information will be lost; uploaded originals remain retained.")) setUpload(!upload); }}
					>
						{upload ? "Hide upload workspace" : "Upload photographs ↗"}
					</button>
					<span>Originals retained · permanent deletion disabled</span>
				</div>
			)}
			{upload && <BatchUpload onSaved={() => refresh((v) => v + 1)} />}
			<div className="media-controls">
				<label>
					Search
					<input
						type="search"
						placeholder="Title, tag, location or caption"
						value={options.search ?? ""}
						onChange={(e) => filter("search", e.target.value)}
					/>
				</label>
				{!publishedOnly && (
					<label>
						Status
						<select
							value={options.status}
							onChange={(e) => filter("status", e.target.value)}
						>
							{["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"].map((value) => (
								<option key={value}>{value}</option>
							))}
						</select>
					</label>
				)}
				{(["category", "orientation", "location", "year"] as const).map(
					(key) => (
						<label key={key}>
							{key}
							<select
								value={options[key] ?? "ALL"}
								onChange={(e) => filter(key, e.target.value)}
							>
								<option value="ALL">All</option>
								{(facets[key] ?? [])
									.filter(Boolean)
									.sort()
									.map((value) => (
										<option key={value}>{value}</option>
									))}
							</select>
						</label>
					),
				)}
				<label>
					Featured
					<select
						value={options.featured ?? ""}
						onChange={(e) => filter("featured", e.target.value)}
					>
						<option value="">All</option>
						<option value="yes">Featured</option>
						<option value="no">Not featured</option>
					</select>
				</label>
				<label>
					Sort
					<select
						value={options.sort ?? "newest"}
						onChange={(e) => filter("sort", e.target.value)}
					>
						{["newest", "oldest", "updated", "title", "editorial"].map(
							(value) => (
								<option key={value}>{value}</option>
							),
						)}
					</select>
				</label>
			</div>
			<div className="media-toolbar">
				<span role="status">
					{loading ? "Loading photographs…" : `${result.total} photographs`} ·{" "}
					{selected.length} selected
				</span>
				<button type="button" onClick={() => setSelected([])}>
					Clear selection
				</button>
				<button
					type="button"
					aria-pressed={view === "list"}
					onClick={() => setView(view === "grid" ? "list" : "grid")}
				>
					{view === "grid" ? "List view" : "Grid view"}
				</button>
				{view === "grid" && (
					<button
						type="button"
						aria-pressed={dense}
						onClick={() => setDense(!dense)}
					>
						Compact grid
					</button>
				)}
				<button
					type="button"
					onClick={() =>
						setOptions({ page: 1, status: publishedOnly ? "PUBLISHED" : "ALL" })
					}
				>
					Reset filters
				</button>
			</div>
			{message && (
				<p className="studio-notice" role="status">
					{message}
				</p>
			)}
			{!onSelect && selected.length > 0 && (
				<fieldset className="media-bulk" disabled={busy}>
					<legend>Apply to selected photographs (maximum 100)</legend>
					{["category", "addTags", "removeTags"].map((key) => (
						<label key={key}>
							{key === "category"
								? "Replace categories"
								: key === "addTags"
									? "Add tags"
									: "Remove tags"}
							<input
								value={bulk[key]}
								onChange={(e) => setBulk({ ...bulk, [key]: e.target.value })}
								placeholder="Comma separated"
							/>
						</label>
					))}
					<label>
						Featured
						<select
							value={bulk.featured}
							onChange={(e) => setBulk({ ...bulk, featured: e.target.value })}
						>
							<option value="">Keep unchanged</option>
							<option value="yes">Yes</option>
							<option value="no">No</option>
						</select>
					</label>
					<label>
						<input
							type="checkbox"
							checked={bulk.archive}
							onChange={(e) => setBulk({ ...bulk, archive: e.target.checked })}
						/>{" "}
						Archive if permitted
					</label>
					<button type="button" onClick={applyBulk}>
						Apply changes
					</button>
				</fieldset>
			)}
			{!loading &&
				(!result.available ? (
					<p className="studio-notice">
						Library unavailable.{" "}
						<button type="button" onClick={() => refresh((v) => v + 1)}>
							Retry
						</button>
					</p>
				) : result.photos.length === 0 ? (
					<p className="studio-notice">
						No photographs match this view. Clear filters or upload photographs
						to begin.
					</p>
				) : null)}
			<div className={`media-results ${view}`} aria-busy={loading}>
				{!loading &&
					result.available &&
					result.photos.map((photo) => (
						<article key={photo._id}>
							<label className="media-select">
								<input
									type="checkbox"
									checked={selected.includes(photo._id)}
									onChange={() => toggle(photo._id)}
									aria-label={`Select ${photo.title}`}
								/>
								<span>
									{selected.includes(photo._id)
										? selected.indexOf(photo._id) + 1
										: photo.status}
								</span>
							</label>
							<button
								type="button"
								className="media-preview"
								onClick={() =>
									onSelect ? toggle(photo._id) : setInspect(photo)
								}
								aria-label={`${onSelect ? "Select" : "Inspect"} ${photo.title}`}
							>
								<Image
									src={photo.src}
									alt={photo.alt || photo.title}
									width={photo.width || 1000}
									height={photo.height || 1000}
									sizes="(max-width:600px) 44vw, 25vw"
								/>
							</button>
							<div className="media-caption">
								<strong>{photo.title}</strong>
								<span>
									{photo.year} · {photo.orientation} ·{" "}
									{photo.status.toLowerCase()}
								</span>
							</div>
						</article>
					))}
			</div>
			<div className="media-toolbar">
				<button
					type="button"
					disabled={loading || (options.page ?? 1) <= 1}
					onClick={() =>
						setOptions((prev) => ({ ...prev, page: (prev.page ?? 1) - 1 }))
					}
				>
					← Previous
				</button>
				<span>
					Page {options.page ?? 1} of{" "}
					{Math.max(1, Math.ceil(result.total / 30))}
				</span>
				<button
					type="button"
					disabled={loading || (options.page ?? 1) * 30 >= result.total}
					onClick={() =>
						setOptions((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))
					}
				>
					Next →
				</button>
				{onSelect && (
					<button
						type="button"
						disabled={busy || !selected.length}
						onClick={confirm}
					>
						Use {selected.length} selected photographs
					</button>
				)}
			</div>
			{inspect && (
				<MediaInspector
					photo={inspect}
					onClose={() => setInspect(null)}
					onSaved={() => refresh((v) => v + 1)}
					onNavigate={(direction) => {
						const index = result.photos.findIndex(
							(photo) => photo._id === inspect._id,
						);
						setInspect(
							result.photos[
								(index + direction + result.photos.length) %
									result.photos.length
							],
						);
					}}
				/>
			)}
		</section>
	);
}
