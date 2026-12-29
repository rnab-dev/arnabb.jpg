"use server";
import { coordinatePublication } from "../../../../lib/publication/coordination";
import { requireAdmin } from "../../../../lib/auth/session";
import { connectToDatabase } from "../../../../lib/db/mongoose";
import Homepage from "../../../../lib/db/models/Homepage";
import {
	configError,
	type HomepageConfig,
} from "../../../../lib/homepage/config";
import { homepageDependencyError } from "../../../../lib/homepage/server";
import { revalidatePath } from "../../../../lib/publication/invalidation";
export async function saveHomepageDraft(
	config: HomepageConfig,
	revision: number,
) {
	await requireAdmin();
	const error = configError(config);
	if (error) return { error };
	if (!Number.isSafeInteger(revision) || revision < 0)
		return { error: "Invalid revision." };
	await connectToDatabase();
	try {
		if (revision === 0) {
			await Homepage.create({ _id: "homepage", revision: 1, draft: config });
			return { revision: 1 };
		}
		const result = await Homepage.updateOne(
			{ _id: "homepage", revision },
			{ $set: { draft: config }, $inc: { revision: 1 } },
			{ runValidators: true },
		);
		if (!result.modifiedCount)
			return { error: "A newer revision exists. Reload before saving." };
		revalidatePath("/admin/homepage");
		return { revision: revision + 1 };
	} catch {
		return {
			error:
				"Draft was not saved. Reload to check the current revision before retrying.",
		};
	}
}
export async function publishHomepage(revision: number) {
 await requireAdmin();
 return coordinatePublication(() => publishHomepageChecked(revision));
}
async function publishHomepageChecked(revision: number) {
	await requireAdmin();
	if (!Number.isSafeInteger(revision) || revision < 1)
		return { error: "Save a draft first." };
	await connectToDatabase();
	const record = await Homepage.findById("homepage").lean();
	if (!record || record.revision !== revision)
		return { error: "A newer revision exists. Reload before publishing." };
	const error = await homepageDependencyError(record.draft);
	if (error) return { error };
	const result = await Homepage.updateOne(
		{ _id: "homepage", revision },
		{
			$set: {
				published: record.draft,
        publishedRevision: revision+1,
				previousPublished: record.published ?? null,
			},
			$inc: { revision: 1 },
		},
		{ runValidators: true },
	);
	if (!result.modifiedCount)
		return { error: "Revision conflict. Nothing was published." };
	revalidatePath("/");
	revalidatePath("/admin/homepage");
	return { revision: revision + 1 };
}
