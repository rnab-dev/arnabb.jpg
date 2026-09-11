import mongoose, { Schema, Document, Model } from "mongoose";

export interface IJournalEntry extends Document {
  slug: string;
  title: string;
  excerpt?: string;
  body?: string;
  date?: Date;
  coverImage?: mongoose.Types.ObjectId;
  relatedTrailId?: mongoose.Types.ObjectId;
  relatedPhotoIds: mongoose.Types.ObjectId[];
  tags: string[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JournalEntrySchema = new Schema<IJournalEntry>(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    excerpt: { type: String, default: null },
    body: { type: String, default: null },
    date: { type: Date, default: null },
    coverImage: { type: Schema.Types.ObjectId, ref: "Photo", default: null },
    relatedTrailId: { type: Schema.Types.ObjectId, ref: "Trail", default: null },
    relatedPhotoIds: [{ type: Schema.Types.ObjectId, ref: "Photo" }],
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

JournalEntrySchema.index({ status: 1 });
JournalEntrySchema.index({ date: -1 });

const JournalEntry: Model<IJournalEntry> =
  mongoose.models.JournalEntry ||
  mongoose.model<IJournalEntry>("JournalEntry", JournalEntrySchema);

export default JournalEntry;
