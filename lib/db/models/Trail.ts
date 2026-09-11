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
  photoIds: mongoose.Types.ObjectId[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: Date;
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
    photoIds: [{ type: Schema.Types.ObjectId, ref: "Photo" }],
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TrailSchema.index({ status: 1 });
TrailSchema.index({ date: -1 });

const Trail: Model<ITrail> =
  mongoose.models.Trail || mongoose.model<ITrail>("Trail", TrailSchema);

export default Trail;
