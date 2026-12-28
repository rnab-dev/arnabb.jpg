import React from "react";
import { requireAdmin } from "../../../lib/auth/session";
import AdminNav from "../../../components/admin/AdminNav";
import "./admin.css";

export const metadata = {
  title: "Editorial Studio — Trails of Light",
  robots: "noindex, nofollow",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Protect all dashboard routes
  const adminUser = await requireAdmin();

  return (
    <div className="editorial-admin-shell">
      <AdminNav userEmail={adminUser.email} />
      <main className="editorial-admin-main" id="admin-content">
        {children}
      </main>
    </div>
  );
}
