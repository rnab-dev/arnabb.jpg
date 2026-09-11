import React from "react";
import Link from "next/link";
import { requireAdmin } from "../../../lib/auth/session";
import { logoutAction } from "../actions";
import "./admin.css";

export const metadata = {
  title: "Admin - Trails of Light",
  robots: "noindex, nofollow",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Protect all dashboard routes
  const adminUser = await requireAdmin();

  return (
    <div className="admin-shell">
      <nav className="admin-nav">
        <div className="admin-nav-brand">
          <Link href="/admin">
            TRAILS OF LIGHT <span className="admin-badge">ADMIN</span>
          </Link>
        </div>
        
        <div className="admin-nav-links">
          <Link href="/admin" className="admin-nav-link">Dashboard</Link>
          <Link href="/admin/photos" className="admin-nav-link">Photos</Link>
          <Link href="/admin/projects" className="admin-nav-link">Projects</Link>
          <Link href="/admin/trails" className="admin-nav-link">Trails</Link>
          <Link href="/admin/journal" className="admin-nav-link">Journal</Link>
        </div>

        <div className="admin-nav-user">
          <span className="admin-user-email">{adminUser.email}</span>
          <form action={logoutAction}>
            <button type="submit" className="admin-logout-btn">Logout</button>
          </form>
        </div>
      </nav>
      
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
