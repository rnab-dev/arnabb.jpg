"use client";
import { useEffect, useRef, useState } from "react";
import { processDraftUpload } from "../../lib/media/batch";
import { createPhotoAction } from "../../app/admin/(dashboard)/photos/actions";
import { uploadOrientation } from "../../lib/media/library";
type Asset = {
	public_id: string;
	secure_url: string;
	width: number;
	height: number;
};
type Job = {
	id: string;
	file: File;
	preview: string;
	title: string;
	year: string;
	state: string;
	error?: string;
	asset?: Asset;
};
export default function BatchUpload({ onSaved }: { onSaved: () => void }) {
	const [jobs, setJobs] = useState<Job[]>([]);
	const jobsRef = useRef(jobs);
	jobsRef.current = jobs;
	useEffect(() => {
    if (!jobs.some(job => job.state !== "saved")) return;
    const protect = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [jobs]);
	const running = useRef(false);
	const cancelled = useRef(false);
	const controller = useRef<AbortController | null>(null);
	const [busy, setBusy] = useState(false);
	useEffect(
		() => () => {
			cancelled.current = true;
			controller.current?.abort();
			for (const job of jobsRef.current) URL.revokeObjectURL(job.preview);
		},
		[],
	);
	const patch = (id: string, change: Partial<Job>) =>
		setJobs((items) =>
			items.map((job) => (job.id === id ? { ...job, ...change } : job)),
		);
	const add = (files: FileList | File[]) => {
		setJobs((items) => [
			...items,
			...Array.from(files)
				.slice(0, 50 - items.length)
				.map((file) => ({
					id: crypto.randomUUID(),
					file,
					preview: URL.createObjectURL(file),
					title: file.name.replace(/\.[^.]+$/, ""),
					year: "",
					state: "queued",
					...(!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
					file.size === 0 ||
					file.size > 15 * 1024 * 1024
						? {
								state: "invalid",
								error: "Choose a JPEG, PNG or WebP up to 15 MB.",
							}
						: {}),
				})),
		]);
	};
	const run = async () => {
		if (running.current) return;
		running.current = true;
		cancelled.current = false;
		setBusy(true);
		try {
			for (const job of jobsRef.current.filter((job) =>
				["queued", "failed", "cancelled"].includes(job.state),
			)) {
				if (cancelled.current) break;
				if (!job.title.trim() || !job.year.trim()) {
					patch(job.id, {
						state: "failed",
						error: "Provide a title and verified year before saving.",
					});
					continue;
				}
				let asset = job.asset;
				try {
					if (!asset) {
						patch(job.id, { state: "uploading", error: "" });
						const body = new FormData();
						body.set("file", job.file);
						controller.current = new AbortController();
						const response = await fetch("/api/admin/upload", {
							method: "POST",
							body,
							signal: controller.current.signal,
						});
						const result = await response.json();
						if (!response.ok) throw new Error(result.error || "Upload failed");
						asset = result;
						patch(job.id, { asset });
					}
					if (cancelled.current) {
						patch(job.id, {
							state: "cancelled",
							error: "Uploaded asset retained. Resume to save it as a draft.",
						});
						break;
					}
					patch(job.id, { state: "saving" });
					const slug =
						(job.title
							.toLowerCase()
							.replace(/[^a-z0-9]+/g, "-")
							.replace(/^-|-$/g, "")
							.slice(0, 65) || "photograph") +
						"-" +
						job.id.slice(0, 8);
					await processDraftUpload(asset, async () => asset, async () => createPhotoAction({
						title: job.title,
						slug,
						year: job.year,
						filename: asset.public_id,
						src: asset.secure_url,
						width: asset.width,
						height: asset.height,
						orientation: uploadOrientation(asset.width, asset.height),
						alt: job.title,
						category: [],
						tags: [],
						status: "DRAFT",
					}), retained => patch(job.id, { asset: retained }));
					patch(job.id, { state: "saved", error: "" });
					onSaved();
				} catch (error) {
					patch(job.id, {
						state: cancelled.current ? "cancelled" : "failed",
						asset,
						error:
							error instanceof Error ? error.message : "Upload or save failed",
					});
				}
			}
		} finally {
			running.current = false;
			setBusy(false);
			controller.current = null;
		}
	};
	return (
		<section className="media-upload" aria-label="Batch upload">
			<h2>Gather new photographs</h2>
			<p>
				Up to 50 files per queue, processed one at a time. Originals are
				retained; new records are drafts. If saving fails, retry reuses the
				uploaded asset. Unsaved uploads may need manual reconciliation.
			</p>
			<section
				aria-label="Drop photographs"
				className="media-drop"
				onDragOver={(event) => event.preventDefault()}
				onDrop={(event) => {
					event.preventDefault();
					if (!busy) add(event.dataTransfer.files);
				}}
			>
				<label>
					Drop photographs here or choose files
					<input
						type="file"
						accept="image/jpeg,image/png,image/webp"
						multiple
						disabled={busy}
						onChange={(event) => {
							if (event.target.files) add(event.target.files);
							event.target.value = "";
						}}
					/>
				</label>
			</section>
			<div className="media-upload-jobs">
				{jobs.map((job) => (
					<article key={job.id}>
						<img src={job.preview} alt="Local upload preview" />
						<label>
							Title
							<input
								value={job.title}
								disabled={busy || job.state === "saved"}
								onChange={(event) =>
									patch(job.id, { title: event.target.value })
								}
							/>
						</label>
						<label>
							Verified year
							<input
								value={job.year}
								disabled={busy || job.state === "saved"}
								onChange={(event) =>
									patch(job.id, { year: event.target.value })
								}
							/>
						</label>
						<span role="status">
							{job.state}
							{job.error ? `: ${job.error}` : ""}
						</span>
						{job.state === "failed" && (
							<button
								type="button"
								disabled={busy}
								onClick={() => {
									patch(job.id, { state: "queued" });
								}}
							>
								Queue retry
							</button>
						)}
					</article>
				))}
			</div>
			<button type="button" disabled={busy || !jobs.length} onClick={run}>
				{busy ? "Processing…" : "Upload / retry unsaved files"}
			</button>
			{busy && (
				<button
					type="button"
					onClick={() => {
						cancelled.current = true;
						controller.current?.abort();
					}}
				>
					Stop after current save / cancel upload
				</button>
			)}
			<p>
				Cancellation cannot undo a server upload or a save already in progress.
				Retained unsaved assets are never deleted automatically.
			</p>
		</section>
	);
}
