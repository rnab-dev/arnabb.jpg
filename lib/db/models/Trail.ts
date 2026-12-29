import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITrail extends Document {
  slug: string;
  name: string;
  location?: string;
  country?: string;
  date?: Date;
  shortDescription?: string;
  diary?: string;
  howToGetThere?: string;
  gettingAround?: string;
  photographyNotes?: string;
  favouriteSpots: string[];
  days?: number;
  coverImage?: mongoose.Types.ObjectId;
  chapters?: import("../../editorial/content").Chapter[];
  journeyStart?: string;
  journeyEnd?: string;
  photoIds: mongoose.Types.ObjectId[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: Date;
  editorialDraft?: import("../../editorial/content").TrailDraft;
  revision?: number;
  publishedRevision?: number;
  previousPublished?: unknown;
  createdAt: Date;
  updatedAt: Date;
}

const TrailSchema = new Schema<ITrail>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    location: { type: String, default: null },
    country: { type: String, default: null },
    date: { type: Date, default: null },
    shortDescription: { type: String, default: null },
    diary: { type: String, default: null },
    howToGetThere: { type: String, default: null },
    gettingAround: { type: String, default: null },
    photographyNotes: { type: String, default: null },
    favouriteSpots: { type: [String], default: [] },
    days: { type: Number, default: null },
    coverImage: { type: Schema.Types.ObjectId, ref: "Photo", default: null },
    chapters: { type: Schema.Types.Mixed, default: undefined },
    journeyStart: { type: String, default: null },
    journeyEnd: { type: String, default: null },
    photoIds: [{ type: Schema.Types.ObjectId, ref: "Photo" }],
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    editorialDraft: { type: Schema.Types.Mixed, default: undefined },
    revision: { type: Number, default: 0 },
    publishedRevision: { type: Number, default: undefined },
    previousPublished: { type: Schema.Types.Mixed, default: undefined },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TrailSchema.index({ status: 1 });
TrailSchema.index({ date: -1 });

const Trail: Model<ITrail> =
  mongoose.models.Trail || mongoose.model<ITrail>("Trail", TrailSchema);

export default Trail;
