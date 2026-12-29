"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { Photo } from "../../types";
import type { HomepageConfig } from "../../lib/homepage/config";
import {
	saveHomepageDraft,
	publishHomepage,
} from "../../app/admin/(dashboard)/homepage/actions";
import MediaPickerModal from "./MediaPickerModal";
import "./homepage-curator.css";
type Slot = "hero" | "featured" | "closing";
export default function HomepageCurator({
	initial,
	initialRevision,
	photos,
	collections,
}: {
	initial: HomepageConfig;
	initialRevision: number;
	photos: Photo[];
	collections: Record<
		"series" | "trails" | "journal",
		{ slug: string; title: string }[]
	>;
}) {
	const [config, setConfig] = useState(initial);
	const [revision, setRevision] = useState(initialRevision);
	const [dirty, setDirty] = useState(false);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [picker, setPicker] = useState<Slot | null>(null);
	const [preview, setPreview] = useState(false);
	const [width, setWidth] = useState(1440);
	useEffect(() => {
		if (!dirty) return;
		const protect = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener("beforeunload", protect);
		return () => window.removeEventListener("beforeunload", protect);
	}, [dirty]);
	useEffect(() => {
		if (!dirty) return;
		const protect = (event: MouseEvent) => {
			if (
				(event.target as HTMLElement).closest("a[href]") &&
				!window.confirm("Leave without saving homepage changes?")
			)
				event.preventDefault();
		};
		document.addEventListener("click", protect, true);
		return () => document.removeEventListener("click", protect, true);
	}, [dirty]);
	const change = (patch: Partial<HomepageConfig>) => {
		setConfig((previous) => ({ ...previous, ...patch }));
		setDirty(true);
		setPreview(false);
	};
	const reorder = (
		key: "hero" | "featured" | "series" | "trails" | "journal",
		from: number,
		to: number,
	) => {
		if (from < 0 || from >= config[key].length || to < 0 || to >= config[key].length) return;
		const values = [...config[key]];
		const [item] = values.splice(from, 1);
		values.splice(to, 0, item);
		change({ [key]: values });
	};
	const action = async (publish = false) => {
		if (publish && !window.confirm("Publish this saved homepage revision?"))
			return;
		setBusy(true);
		setMessage("");
		try {
			const result = publish
				? await publishHomepage(revision)
				: await saveHomepageDraft(config, revision);
			if (result.error) setMessage(result.error);
			else {
				setRevision(result.revision);
				setDirty(false);
				setMessage(
					publish
						? "Homepage published. Previous published configuration retained."
						: "Draft saved. Live homepage unchanged.",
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
	return (
		<div className="homepage-curator">
			<header className="studio-masthead">
				<div>
					<p className="studio-masthead-eyebrow">
						Homepage / Revision {revision}
					</p>
					<h1 className="studio-masthead-title">Shape the first impression.</h1>
					<p>
						All selectable media is published. Missing saved references are
						shown explicitly.
					</p>
				</div>
			</header>
			<div className="curator-actions">
				<button
					disabled={busy || (!dirty && revision > 0)}
					onClick={() => action()}
					type="button"
				>
					Save draft
				</button>
				<button
					disabled={busy || dirty || !revision}
					type="button"
					onClick={() => setPreview(!preview)}
				>
					Preview saved draft
				</button>
				<button
					disabled={busy || dirty || !revision}
					type="button"
					onClick={() => action(true)}
				>
					Publish saved revision
				</button>
				<span role="status">
					{dirty ? "Unsaved changes. " : ""}
					{message}
				</span>
			</div>
			<fieldset disabled={busy}>
				{(["hero", "featured", "closing"] as const).map((key) => (
					<section key={key}>
						<h2>
							{key === "hero"
								? "Opening sequence"
								: key === "featured"
									? "Looking / featured photographs"
									: "Closing photograph"}
						</h2>
						<button type="button" onClick={() => setPicker(key)}>
							Choose published photographs
						</button>
						<div className="curator-photos">
							{(key === "closing" ? [config.closing] : config[key])
								.filter(Boolean)
								.map((slug, index) => {
									const photo = photos.find((photo) => photo.slug === slug);
									return (
										<article
											key={slug}
											draggable={key !== "closing"}
											onDragStart={(event) =>
												event.dataTransfer.setData("text/plain", String(index))
											}
											onDragOver={(event) => event.preventDefault()}
											onDrop={(event) => {
												event.preventDefault();
												const from = Number(
													event.dataTransfer.getData("text/plain"),
												);
												if (key !== "closing" && Number.isInteger(from))
													reorder(key, from, index);
											}}
										>
											{photo ? (
												<Image
													src={photo.src}
													alt={photo.alt || photo.title}
													width={photo.width}
													height={photo.height}
													sizes="30vw"
												/>
											) : (
												<p>Missing or unpublished: {slug}</p>
											)}
											<p>
												{photo?.title ?? slug} ·{" "}
												{photo ? "Published" : "Ineligible"}
											</p>
											{key !== "closing" && (
												<>
													<button
														type="button"
														aria-label={`Move ${slug} up`}
														onClick={() => reorder(key, index, index - 1)}
													>
														↑
													</button>
													<button
														type="button"
														aria-label={`Move ${slug} down`}
														onClick={() => reorder(key, index, index + 1)}
													>
														↓
													</button>
													<button
														type="button"
														onClick={() =>
															change({
																[key]: config[key].filter(
																	(value) => value !== slug,
																),
															})
														}
													>
														Remove
													</button>
												</>
											)}
											{key === "hero" && (
												<label>
													<input
														type="radio"
														name="opening"
														checked={config.opening === slug}
														onChange={() => change({ opening: slug })}
													/>{" "}
													Default opening
												</label>
											)}
										</article>
									);
								})}
						</div>
					</section>
				))}
				{(["series", "trails", "journal"] as const).map((key) => (
					<section key={key}>
						<h2>Featured {key}</h2>
						<label>
							Add published {key}
							<select
								value=""
								onChange={(event) => {
									if (
										event.target.value &&
										!config[key].includes(event.target.value)
									)
										change({ [key]: [...config[key], event.target.value] });
								}}
							>
								<option value="">Choose…</option>
								{collections[key].map((item) => (
									<option key={item.slug} value={item.slug}>
										{item.title}
									</option>
								))}
							</select>
						</label>
						{config[key].map((slug, index) => (
							<div className="curator-row" key={slug}>
								<span>
									{collections[key].find((item) => item.slug === slug)?.title ??
										`${slug} (missing or unpublished)`}
								</span>
								<button
									type="button"
									onClick={() => reorder(key, index, index - 1)}
									aria-label={`Move ${slug} up`}
								>
									↑
								</button>
								<button
									type="button"
									onClick={() => reorder(key, index, index + 1)}
									aria-label={`Move ${slug} down`}
								>
									↓
								</button>
								<button
									type="button"
									onClick={() =>
										change({
											[key]: config[key].filter((value) => value !== slug),
										})
									}
								>
									Remove
								</button>
							</div>
						))}
					</section>
				))}
				<section>
					<h2>Editorial text</h2>
					{(["introduction", "personalNote", "closingText"] as const).map(
						(key) => (
							<label key={key}>
								{key}
								<textarea
									value={config[key]}
									onChange={(event) => change({ [key]: event.target.value })}
								/>
							</label>
						),
					)}
				</section>
			</fieldset>
			{picker && (
				<MediaPickerModal
					isOpen
					title={`Choose ${picker} photographs`}
					publishedOnly
					multiple={picker !== "closing"}
					onClose={() => setPicker(null)}
					onSelect={(selected) => {
						const slugs = selected.map((photo) => photo.slug);
						change(
							picker === "closing"
								? { closing: slugs[0] }
								: picker === "hero"
									? {
											hero: slugs,
											opening: slugs.includes(config.opening)
												? config.opening
												: slugs[0],
										}
									: { featured: slugs },
						);
						setPicker(null);
					}}
				/>
			)}
			{preview && (
				<section>
					<h2>Saved draft preview</h2>
					<button type="button" onClick={() => setWidth(1440)}>
						Desktop
					</button>
					<button type="button" onClick={() => setWidth(390)}>
						Mobile
					</button>
					<div className="curator-preview">
						<iframe
							title="Protected homepage draft preview"
							src={`/admin/homepage-preview?revision=${revision}`}
							style={{ width }}
						/>
					</div>
				</section>
			)}
		</div>
	);
}
