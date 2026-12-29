import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "crypto";
import { connectToDatabase } from "../db/mongoose";
import { AdminSession } from "../db/models/AdminSession";
import { AdminUser, type IAdminUser } from "../db/models/AdminUser";
import mongoose from "mongoose";

const SESSION_COOKIE_NAME = "admin_session";
const SESSION_DURATION_DAYS = 7;
const SESSION_DURATION_MS = SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000;

export async function createSession(userId: mongoose.Types.ObjectId): Promise<void> {
  await connectToDatabase();

  const sessionId = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await AdminSession.create({
    sessionId,
    userId,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function verifySession(): Promise<IAdminUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) {
    return null;
  }

  await connectToDatabase();

  const session = await AdminSession.findOne({ sessionId }).populate({ path: "userId", model: AdminUser });
  
  if (!session) {
    return null;
  }

  if (session.expiresAt < new Date()) {
    // Should be cleaned up by TTL, but just in case
    await AdminSession.deleteOne({ _id: session._id });
    return null;
  }

  const user = session.userId as unknown as IAdminUser;

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return user;
}

export async function requireAdmin(): Promise<IAdminUser> {
  const user = await verifySession();
  
  if (!user) {
    redirect("/admin/login");
  }

  return user;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    await connectToDatabase();
    await AdminSession.deleteOne({ sessionId });
  }

  // Also set it to empty string and expire it immediately as a fallback for Next.js bugs
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    maxAge: 0,
    expires: new Date(0),
    path: "/",
  });
  
  cookieStore.delete(SESSION_COOKIE_NAME);
}
