import mongoose, { type Model } from "mongoose";
import Photo from "../db/models/Photo";
import Homepage from "../db/models/Homepage";
import Project from "../db/models/Project";
import Trail from "../db/models/Trail";
import Journal from "../db/models/JournalEntry";
import { connectToDatabase } from "../db/mongoose";
import { requireAdmin } from "../auth/session";
import {
	photoReadiness,
	sameContent,
	isPublishingType,
	previewPath,
	type PublishingType,
	type Readiness,
} from "./readiness";
import { fromRecord } from "../editorial/content";
import { draftFromRecord } from "../series/composition";
import { seriesDependencyError } from "../series/server";
import { editorialDependencyError } from "../editorial/workflow";
import { homepageDependencyError } from "../homepage/server";
interface DeskRecord {
	_id: mongoose.Types.ObjectId;
	slug: string;
	title?: string;
	name?: string;
	status: string;
	revision?: number;
	publishedRevision?: number;
	editorialDraft?: unknown;
	updatedAt?: Date;
	[key: string]: unknown;
}
export const deskModel = (type: Exclude<PublishingType, "homepage">) =>
	(type === "photos"
		? Photo
		: type === "projects"
			? Project
			: type === "trails"
				? Trail
				: Journal) as unknown as Model<DeskRecord>;
export interface DeskItem {
	type: PublishingType;
	id: string;
	title: string;
	state: string;
	revision: number | null;
	publishedRevision: number | null;
	pending: boolean;
	updatedAt: string;
	editor: string;
	preview: string;
	hasSavedDraft: boolean;
}
export interface DeskOptions {
	type?: string;
	state?: string;
	search?: string;
	page?: number;
}
function pending(type: PublishingType, record: Record<string, unknown>) {
	if (
		record.publishedRevision !== undefined &&
		record.revision === record.publishedRevision
	)
		return false;
	if (
		type === "photos" ||
		record.status !== "PUBLISHED" ||
		!record.editorialDraft
	)
		return false;
	const live =
		type === "projects"
			? draftFromRecord(record)
			: fromRecord(type as "trails" | "journal", record);
	return !sameContent(live, record.editorialDraft);
}
export async function loadDesk(options: DeskOptions = {}) {
	await requireAdmin();
	return loadDeskRecords(options);
}
export async function loadDeskRecords(options: DeskOptions = {}) {
	options = options && typeof options === "object" ? options : {};
	const page = Number.isSafeInteger(options.page)
		? Math.max(1, Math.min(100000, options.page))
		: 1;
	const selected =
		options.type && isPublishingType(options.type) ? options.type : "all";
	const state = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(options.state ?? "")
		? options.state
		: "ALL";
	const search =
		typeof options.search === "string"
			? options.search
					.trim()
					.slice(0, 100)
					.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
			: "";
	try {
		await connectToDatabase();
		const counts: Record<
			string,
			{
				total: number;
				draft: number;
				published: number;
				archived: number;
			}
		> = {};
		const items: DeskItem[] = [];
		let maxPages = 1;
		const perType = selected === "all" ? 5 : 20;
		for (const type of ["photos", "projects", "trails", "journal"] as const) {
			const Model = deskModel(type);
			const grouped = await Model.aggregate([
				{ $group: { _id: "$status", count: { $sum: 1 } } },
			]);
			const number = (value: string) =>
				grouped.find((item) => item._id === value)?.count ?? 0;
			counts[type] = {
				total: grouped.reduce((sum, item) => sum + item.count, 0),
				draft: number("DRAFT"),
				published: number("PUBLISHED"),
				archived: number("ARCHIVED"),
			};
			if (selected !== "all" && selected !== type) continue;
			const query: Record<string, unknown> = {
				...(state !== "ALL" ? { status: state } : {}),
			};
			if (search)
				query.$or = [
					{ title: { $regex: search, $options: "i" } },
					{ name: { $regex: search, $options: "i" } },
					{ slug: { $regex: search, $options: "i" } },
				];
			const total = await Model.countDocuments(query);
			maxPages = Math.max(maxPages, Math.ceil(total / perType));
			const records = await Model.find(query)
				.sort({ updatedAt: -1, _id: -1 })
				.skip((page - 1) * perType)
				.limit(perType)
				.lean();
			for (const record of records) {
				const id = String(record._id);
				let changed = false;
				try {
					changed = pending(type, record);
				} catch {
					changed = Boolean(record.editorialDraft);
				}
				const revision = type === "photos" ? null : (record.revision ?? 0);
				items.push({
					type,
					id,
					title: String(
						(record.editorialDraft as Record<string, unknown>)?.title ??
							(record.editorialDraft as Record<string, unknown>)?.name ??
							record.title ??
							record.name ??
							record.slug,
					),
					state: record.status ?? "UNCLASSIFIED",
					revision,
					publishedRevision: record.publishedRevision ?? null,
					pending: changed,
					updatedAt: record.updatedAt?.toISOString() ?? "",
					editor: `/admin/${type}/${id}`,
					preview: previewPath(type, id, revision ?? 0),
					hasSavedDraft: type === "photos" || Boolean(record.editorialDraft),
				});
			}
		}
		const homepage = await Homepage.findById("homepage").lean();
		const homeState = homepage?.published ? "PUBLISHED" : "DRAFT";
		counts.homepage = {
			total: homepage ? 1 : 0,
			draft: homepage && !homepage.published ? 1 : 0,
			published: homepage?.published ? 1 : 0,
			archived: 0,
		};
		if (
			homepage &&
			page === 1 &&
			(selected === "all" || selected === "homepage") &&
			(state === "ALL" || state === homeState) &&
			(!search || /homepage/i.test(search))
		)
			items.unshift({
				type: "homepage",
				id: "homepage",
				title: "Homepage",
				state: homeState,
				revision: homepage.revision,
				publishedRevision: homepage.publishedRevision ?? null,
				pending: !sameContent(homepage.draft, homepage.published),
				updatedAt: "",
				editor: "/admin/homepage",
				preview: previewPath("homepage", "homepage", homepage.revision),
				hasSavedDraft: true,
			});
		let transactions = "Unverified";
		try {
			const hello = await mongoose.connection.db.admin().command({ hello: 1 });
			transactions =
				(hello.setName || hello.msg === "isdbgrid") && hello.maxWireVersion >= 8
					? "Server advertises transaction capability (publication protocol not integration-tested)"
					: "Server does not advertise compatible transaction support";
		} catch {
			/* Server diagnostics may not be permitted. */
		}
		return {
			available: true,
			items,
			counts,
			pages: maxPages,
			page,
			transactions,
		};
	} catch {
		return {
			available: false,
			items: [],
			counts: {},
			pages: 1,
			page,
			transactions: "Database unavailable",
		};
	}
}
export async function checkReadiness(
	type: PublishingType,
	id: string,
	expectedRevision?: number,
): Promise<Readiness> {
	await requireAdmin();
	if (
		!isPublishingType(type) ||
		(type !== "homepage" && !mongoose.isValidObjectId(id))
	)
		return { blockers: ["Invalid content identifier."], recommendations: [] };
	try {
		await connectToDatabase();
		if (type === "homepage") {
			const record = await Homepage.findById("homepage").lean();
			if (!record)
				return {
					blockers: ["Save a homepage draft first."],
					recommendations: [],
				};
			if (
				expectedRevision !== undefined &&
				record.revision !== expectedRevision
			)
				return {
					blockers: ["Revision conflict. Reload the publishing desk."],
					recommendations: [],
				};
			const error = await homepageDependencyError(record.draft);
			return { blockers: error ? [error] : [], recommendations: [] };
		}
		const record = await deskModel(type).findById(id).lean();
		if (!record)
			return { blockers: ["Content no longer exists."], recommendations: [] };
		if (type === "photos") return photoReadiness(record);
		if (
			expectedRevision !== undefined &&
			(record.revision ?? 0) !== expectedRevision
		)
			return {
				blockers: ["Revision conflict. Reload the publishing desk."],
				recommendations: [],
			};
		if (!record.editorialDraft)
			return {
				blockers: ["Save an editable draft in the content editor first."],
				recommendations: [],
			};
		const error =
			type === "projects"
				? await seriesDependencyError(
						record.editorialDraft as import("../series/composition").SeriesDraft,
						true,
					)
				: await editorialDependencyError(
						type,
						record.editorialDraft as import("../editorial/content").ContentDraft,
						true,
					);
		const recommendations: string[] = [];
		if (
			!record.editorialDraft["description"] &&
			!record.editorialDraft["excerpt"] &&
			!record.editorialDraft["shortDescription"]
		)
			recommendations.push(
				"Consider a concise editorial introduction where appropriate.",
			);
		return { blockers: error ? [error] : [], recommendations };
	} catch {
		return {
			blockers: [
				"Readiness could not be verified. Retry when the archive is available.",
			],
			recommendations: [],
		};
	}
}
