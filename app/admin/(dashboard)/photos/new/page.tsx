import React from "react";
import { requireAdmin } from "../../../../../lib/auth/session";
import PhotoEditorClient from "../PhotoEditorClient";

export const metadata = {
  title: "Add Photo - Admin",
  robots: "noindex, nofollow",
};

export default async function NewPhotoPage() {
  await requireAdmin();

  return <PhotoEditorClient />;
}
