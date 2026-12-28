import React from "react";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import TrailModel from "../../../../../lib/db/models/Trail";
import JournalEditorClient from "../JournalEditorClient";

export const metadata = {
  title: "Write Journal Story — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function NewJournalPage() {
  await requireAdmin();
  await connectToDatabase();

  const trails = await TrailModel.find().select("name slug").lean();
  const serializedTrails = trails.map((t) => ({
    _id: t._id.toString(),
    name: t.name,
    slug: t.slug,
  }));

  return <JournalEditorClient trails={serializedTrails} />;
}

