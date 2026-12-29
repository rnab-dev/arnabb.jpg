import mongoose, { Schema } from "mongoose";
import type { HomepageConfig } from "../../homepage/config";
interface HomepageRecord {
	_id: string;
	revision: number;
  publishedRevision?: number;
	draft: HomepageConfig;
	published: HomepageConfig | null;
	previousPublished: HomepageConfig | null;
}
const schema = new Schema<HomepageRecord>(
	{
		_id: { type: String, required: true },
		revision: { type: Number, required: true },
    publishedRevision: { type: Number, default: undefined },
		draft: { type: Schema.Types.Mixed, required: true },
		published: { type: Schema.Types.Mixed, default: null },
		previousPublished: { type: Schema.Types.Mixed, default: null },
	},
	{ timestamps: true },
);
export default (mongoose.models.Homepage as mongoose.Model<HomepageRecord>) ||
	mongoose.model<HomepageRecord>("Homepage", schema);
