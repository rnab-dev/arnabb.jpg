import { redirect } from "next/navigation";
import { verifySession } from "../../../lib/auth/session";
import AdminLoginClient from "./LoginClient";

export const metadata = {
  title: "Admin Login - Trails of Light",
  robots: "noindex, nofollow",
};

export default async function AdminLoginPage() {
  const user = await verifySession();
  
  if (user) {
    redirect("/admin");
  }

  return <AdminLoginClient />;
}
