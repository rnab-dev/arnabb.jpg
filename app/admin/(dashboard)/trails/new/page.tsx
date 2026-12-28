import React from "react";
import { requireAdmin } from "../../../../../lib/auth/session";
import TrailEditorClient from "../TrailEditorClient";

export const metadata = {
  title: "Create Trail — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function NewTrailPage() {
  await requireAdmin();
  return <TrailEditorClient />;
}

