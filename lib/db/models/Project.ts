import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProject extends Document {
	slug: string;
	label: string;
	title: string;
	year: string;
	category: string;
	location: string;
	description: string;
	tags: string[];
	theme: "ivory" | "gray" | "black" | "ochre";
	status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
	publishedAt?: Date;
	primary: mongoose.Types.ObjectId;
	secondaries: mongoose.Types.ObjectId[];
	storyBlocks: any[];
	editorialDraft?: import("../../series/composition").SeriesDraft;
	revision?: number;
  publishedRevision?: number;
	previousPublished?: unknown;
	createdAt: Date;
	updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
	{
		slug: { type: String, required: true, unique: true },
		label: {
			type: String,
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		title: { type: String, required: true },
		year: {
			type: String,
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		category: {
			type: String,
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		location: {
			type: String,
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		description: {
			type: String,
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		tags: {
			type: [String],
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		theme: {
			type: String,
			enum: ["ivory", "gray", "black", "ochre"],
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		status: {
			type: String,
			enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
			default: "DRAFT",
		},
		publishedAt: { type: Date, default: null },
		primary: {
			type: Schema.Types.ObjectId,
			ref: "Photo",
			required: function () {
				return this.status === "PUBLISHED";
			},
		},
		secondaries: [{ type: Schema.Types.ObjectId, ref: "Photo" }],
		storyBlocks: { type: Schema.Types.Mixed, default: [] },
		editorialDraft: { type: Schema.Types.Mixed, default: undefined },
		revision: { type: Number, default: 0 },
    publishedRevision: { type: Number, default: undefined },
		previousPublished: { type: Schema.Types.Mixed, default: undefined },
	},
	{ timestamps: true },
);

ProjectSchema.index({ status: 1 });

const Project: Model<IProject> =
	mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);

export default Project;
