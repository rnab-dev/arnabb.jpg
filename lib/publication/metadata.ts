import Photo from "../db/models/Photo";
import { requireAdmin } from "../auth/session";
import { connectToDatabase } from "../db/mongoose";
import { photoReadiness } from "./readiness";
export async function metadataReview(page = 1) {
	await requireAdmin();
	page = Number.isSafeInteger(page) ? Math.max(1, Math.min(100000, page)) : 1;
	try {
		await connectToDatabase();
		const total = await Photo.countDocuments({});
		const photos = await Photo.find()
			.sort({ updatedAt: -1, _id: -1 })
			.skip((page - 1) * 20)
			.limit(20)
			.lean();
		const filenames = photos.map((photo) => photo.filename).filter(Boolean);
		const sources = photos.map((photo) => photo.src).filter(Boolean);
		const assets = await Photo.aggregate([
			{ $match: { filename: { $in: filenames } } },
			{ $group: { _id: "$filename", count: { $sum: 1 } } },
			{ $match: { count: { $gt: 1 } } },
		]);
		const urls = await Photo.aggregate([
			{ $match: { src: { $in: sources } } },
			{ $group: { _id: "$src", count: { $sum: 1 } } },
			{ $match: { count: { $gt: 1 } } },
		]);
		const categories = await Photo.aggregate([
			{ $unwind: "$category" },
			{ $match: { category: { $type: "string" } } },
			{
				$group: {
					_id: { $toLower: { $trim: { input: "$category" } } },
					variants: { $addToSet: "$category" },
				},
			},
			{ $match: { "variants.1": { $exists: true } } },
			{ $limit: 50 },
		]);
		return {
			available: true,
			total,
			page,
			pages: Math.max(1, Math.ceil(total / 20)),
			categories: categories.map((group) => ({
				key: String(group._id),
				variants: group.variants as string[],
			})),
			rows: photos.map((photo) => {
				const report = photoReadiness(photo);
				return {
					id: String(photo._id),
					title: photo.title || "Missing title",
					issues: [
						...report.blockers,
						...report.recommendations,
						...(assets.some((asset) => asset._id === photo.filename) ||
						urls.some((url) => url._id === photo.src)
							? [
									"Potential shared/duplicate asset or source URL. Review manually; do not delete.",
								]
							: []),
					],
				};
			}),
		};
	} catch {
		return {
			available: false,
			total: 0,
			page,
			pages: 1,
			categories: [],
			rows: [],
		};
	}
}
