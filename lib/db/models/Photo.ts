import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPhoto extends Document {
  slug: string;
  filename: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  orientation: string;
  title: string;
  description?: string;
  shortCaption?: string;
  category: string[];
  tags: string[];
  location?: string;
  country?: string;
  year: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: Date;
  photographerNote?: string;
  sortOrder: number;
  projectId?: mongoose.Types.ObjectId;
  trailId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PhotoSchema = new Schema<IPhoto>(
  {
    slug: { type: String, required: true, unique: true },
    filename: { type: String, required: true },
    src: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    alt: { type: String, required: true },
    orientation: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: null },
    shortCaption: { type: String, default: null },
    category: { type: [String], required: true },
    tags: { type: [String], required: true },
    location: { type: String, default: null },
    country: { type: String, default: null },
    year: { type: String, required: true },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    publishedAt: { type: Date, default: null },
    photographerNote: { type: String, default: null },
    sortOrder: { type: Number, required: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    trailId: { type: Schema.Types.ObjectId, ref: "Trail", default: null },
  },
  { timestamps: true }
);

PhotoSchema.index({ status: 1 });
PhotoSchema.index({ sortOrder: 1 });
PhotoSchema.index({ projectId: 1 });
PhotoSchema.index({ trailId: 1 });

const Photo: Model<IPhoto> =
  mongoose.models.Photo || mongoose.model<IPhoto>("Photo", PhotoSchema);

export default Photo;
