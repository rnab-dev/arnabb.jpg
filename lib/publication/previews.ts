import mongoose from "mongoose";
import { requireAdmin } from "../auth/session";
import { connectToDatabase } from "../db/mongoose";
import Photo from "../db/models/Photo";
export async function loadPhotographPreview(id: string) {
	await requireAdmin();
	if (!mongoose.isValidObjectId(id))
		return { error: "Invalid photograph preview." };
	await connectToDatabase();
	const record = await Photo.findById(id).lean();
	if (!record) return { error: "Photograph unavailable." };
	return {
		photo: {
			...JSON.parse(JSON.stringify(record)),
			id: String(record._id),
			databaseId: String(record._id),
			published: record.status === "PUBLISHED",
		},
	};
}
