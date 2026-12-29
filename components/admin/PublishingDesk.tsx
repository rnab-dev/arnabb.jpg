"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
	loadPublishingDesk,
	checkPublishingPage,
	publishFromDesk,
	discardDraft,
	refreshPublicViews,
} from "../../app/admin/(dashboard)/publishing/actions";
import type { DeskItem } from "../../lib/publication/desk";
import type { Readiness } from "../../lib/publication/readiness";
import ProtectedPreviewFrame from "./ProtectedPreviewFrame";
import "./publishing.css";
export default function PublishingDesk() {
	const [options, setOptions] = useState({
		type: "all",
		state: "ALL",
		search: "",
		page: 1,
	});
	const [data, setData] = useState<Awaited<
		ReturnType<typeof loadPublishingDesk>
	> | null>(null);
	const [loading, setLoading] = useState(true);
	const [reports, setReports] = useState<Record<string, Readiness>>({});
	const [filter, setFilter] = useState("all");
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [preview, setPreview] = useState<DeskItem | null>(null);
	const [revision, refresh] = useState(0);
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		let active = true;
		setLoading(true);
		setReports({});
		const timer = setTimeout(
			() =>
				loadPublishingDesk(options)
					.then((value) => {
						if (active) setData(value);
					})
					.catch(() => {
						if (active) setData(null);
					})
					.finally(() => {
						if (active) setLoading(false);
					}),
			200,
		);
		return () => {
			active = false;
			clearTimeout(timer);
		};
	}, [options, revision]);
	useEffect(() => {
		if (preview) dialog.current?.showModal();
		else dialog.current?.close();
	}, [preview]);
	const check = async () => {
		setBusy(true);
		setMessage("");
		try {
			setReports(await checkPublishingPage(data?.items ?? []));
		} catch {
			setMessage(
				"Readiness unavailable. Retry when the archive can be reached.",
			);
		} finally {
			setBusy(false);
		}
	};
	const act = async (item: DeskItem, discard = false) => {
		if (
			!window.confirm(
				discard
					? `Discard unpublished edits to ${item.title} and copy its current published snapshot into the draft?`
					: `Publish ${item.title}? The server will revalidate dependencies and revisions.`,
			)
		)
			return;
		setBusy(true);
		try {
			const result = discard
				? await discardDraft(item.type, item.id, item.revision)
				: await publishFromDesk(
						item.type,
						item.id,
						item.revision,
						item.updatedAt,
					);
			setMessage(
				result.error ??
					(discard
						? "Draft reset to the current published snapshot."
						: "Publication completed."),
			);
			refresh((value) => value + 1);
		} catch {
			setMessage(
				"Operation failed or outcome is uncertain. Reload before retrying.",
			);
		} finally {
			setBusy(false);
		}
	};
	const items = (data?.items ?? []).filter((item) =>
		filter === "pending"
			? item.pending
			: filter === "blocked"
				? Boolean(reports[`${item.type}:${item.id}`]?.blockers.length)
				: true,
	);
	return (
		<div className="publishing-desk">
			<header className="studio-masthead">
				<div>
					<p className="studio-masthead-eyebrow">Editorial management</p>
					<h1 className="studio-masthead-title">Ready to be seen.</h1>
					<p>Review saved work, dependencies and publication states.</p>
				</div>
				<Link href="/admin/metadata">Metadata review ↗</Link>
			</header>
			{data?.available && (
				<>
					<div className="publishing-counts">
						{Object.entries(data.counts).map(([type, count]) => (
							<div key={type}>
								<h2>{type === "projects" ? "Series" : type}</h2>
								<strong>{count.total}</strong>
								<p>
									{count.draft} draft · {count.published} published ·{" "}
									{count.archived} archived
								</p>
							</div>
						))}
					</div>
					<p className="publishing-note">
						{data.transactions}. All participating public mutations use a shared
						transaction write guard; live concurrent Atlas verification remains
						pending.
					</p>
				</>
			)}
			<button
				type="button"
				disabled={busy}
				onClick={async () => {
					setBusy(true);
					try {
						await refreshPublicViews();
						setMessage("Public views marked for refresh.");
					} catch {
						setMessage("Public refresh failed. Retry shortly.");
					} finally {
						setBusy(false);
					}
				}}
			>
				Refresh public views
			</button>
			<div className="publishing-controls">
				<label>
					Search
					<input
						type="search"
						value={options.search}
						onChange={(event) =>
							setOptions({ ...options, search: event.target.value, page: 1 })
						}
					/>
				</label>
				<label>
					Content
					<select
						value={options.type}
						onChange={(event) =>
							setOptions({ ...options, type: event.target.value, page: 1 })
						}
					>
						{["all", "photos", "homepage", "projects", "trails", "journal"].map(
							(value) => (
								<option key={value}>{value}</option>
							),
						)}
					</select>
				</label>
				<label>
					State
					<select
						value={options.state}
						onChange={(event) =>
							setOptions({ ...options, state: event.target.value, page: 1 })
						}
					>
						{["ALL", "DRAFT", "PUBLISHED", "ARCHIVED"].map((value) => (
							<option key={value}>{value}</option>
						))}
					</select>
				</label>
				<label>
					Current page review
					<select
						value={filter}
						onChange={(event) => setFilter(event.target.value)}
					>
						<option value="all">All records</option>
						<option value="pending">Unpublished draft changes</option>
						<option value="blocked">Blocking dependencies / validation</option>
					</select>
				</label>
				<button
					type="button"
					disabled={busy || loading || !data?.available}
					onClick={check}
				>
					Check this page
				</button>
			</div>
			<p className="publishing-note">
				Readiness and unpublished-change filters apply to this bounded page.
				“All content” shows up to five records per collection per page. Counts
				reflect database states, not a fabricated readiness total. Optional
				recommendations never replace publication validation.
			</p>
			<p role="status">
				{busy ? "Checking or saving… " : ""}
				{message}
			</p>
			{loading ? (
				<p role="status">Loading publication records…</p>
			) : !data?.available ? (
				<section className="studio-notice">
					<h2>Publishing data is unavailable.</h2>
					<p>Counts and readiness are not presented as zero.</p>
					<button type="button" onClick={() => refresh((value) => value + 1)}>
						Retry
					</button>
				</section>
			) : (
				<>
					<div className="publishing-records">
						{items.length === 0 ? (
							<p className="studio-notice">
								No records match this view. For blocking issues, run “Check this
								page” first.
							</p>
						) : (
							items.map((item) => {
								const report = reports[`${item.type}:${item.id}`];
								return (
									<article key={`${item.type}:${item.id}`}>
										<div>
											<span className="publishing-label">
												{item.type} / {item.state}
											</span>
											<h2>
												<Link href={item.editor}>{item.title} ↗</Link>
											</h2>
											<p>
												{item.revision === null
													? "Photograph: timestamp conflict check; no separate draft history."
													: `Saved revision ${item.revision} · Published revision ${item.publishedRevision ?? "not recorded for this existing content"}`}
											</p>
											{item.pending && (
												<p>
													Unpublished draft content differs from the live
													snapshot.
												</p>
											)}
										</div>
										<div className="publishing-readiness">
											{!report ? (
												<p>Readiness not checked.</p>
											) : (
												<>
													<strong>
														{report.blockers.length
															? "Blocked"
															: "Ready for server revalidation"}
													</strong>
													{report.blockers.map((text) => (
														<p key={text} className="publishing-blocker">
															{text}
														</p>
													))}
													{report.recommendations.map((text) => (
														<p key={text}>Optional: {text}</p>
													))}
												</>
											)}
										</div>
										<div className="publishing-row-actions">
											<button type="button" onClick={() => setPreview(item)}>
												Protected preview
											</button>
											<Link href={item.editor}>Open editor ↗</Link>
											<button
												type="button"
												disabled={
													busy ||
													!item.hasSavedDraft ||
													!report ||
													Boolean(report.blockers.length) ||
													(item.type === "photos" && item.state === "PUBLISHED")
												}
												onClick={() => act(item)}
											>
												Publish
											</button>
											{item.type !== "photos" &&
												item.state === "PUBLISHED" &&
												item.pending && (
													<button
														type="button"
														disabled={busy}
														onClick={() => act(item, true)}
													>
														Discard draft changes
													</button>
												)}
										</div>
									</article>
								);
							})
						)}
					</div>
					<div className="publishing-pagination">
						<button
							type="button"
							disabled={loading || options.page <= 1}
							onClick={() => setOptions({ ...options, page: options.page - 1 })}
						>
							← Previous
						</button>
						<span>
							Page {options.page} of {data.pages}
						</span>
						<button
							type="button"
							disabled={loading || options.page >= data.pages}
							onClick={() => setOptions({ ...options, page: options.page + 1 })}
						>
							Next →
						</button>
					</div>
				</>
			)}
			<dialog
				ref={dialog}
				className="publishing-preview-dialog"
				onCancel={(event) => {
					event.preventDefault();
					setPreview(null);
				}}
				aria-label="Protected publication preview"
			>
				<button type="button" onClick={() => setPreview(null)}>
					Close ×
				</button>
				{preview && (
					<ProtectedPreviewFrame
						title={`Preview ${preview.title}`}
						src={preview.preview}
					/>
				)}
			</dialog>
		</div>
	);
}
