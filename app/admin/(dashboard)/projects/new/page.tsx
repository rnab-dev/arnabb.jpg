import React from "react";
import { requireAdmin } from "../../../../../lib/auth/session";
import ProjectEditorClient from "../ProjectEditorClient";

export const metadata = {
  title: "Curate Project — Editorial Studio",
  robots: "noindex, nofollow",
};

export default async function NewProjectPage() {
  await requireAdmin();
  return <ProjectEditorClient />;
}

