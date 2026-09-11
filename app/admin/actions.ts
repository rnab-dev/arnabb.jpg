"use server";

import { redirect } from "next/navigation";
import { connectToDatabase } from "../../lib/db/mongoose";
import { AdminUser } from "../../lib/db/models/AdminUser";
import { verifyPassword } from "../../lib/auth/password";
import { createSession, destroySession } from "../../lib/auth/session";
import { revalidatePath } from "next/cache";

export interface LoginActionState {
  error?: string;
}

export async function loginAction(prevState: LoginActionState, formData: FormData): Promise<LoginActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Invalid email or password." };
  }

  try {
    await connectToDatabase();
    
    // 1. Find the AdminUser by email
    const user = await AdminUser.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // Do not reveal whether the email exists
      return { error: "Invalid email or password." };
    }

    // 2. Ensure the account is ACTIVE
    if (user.status !== "ACTIVE") {
      return { error: "Invalid email or password." };
    }

    // 3. Verify the password
    const isMatch = await verifyPassword(password, user.passwordHash);
    
    if (!isMatch) {
      return { error: "Invalid email or password." };
    }

    // 4. Create MongoDB session & HTTP-only cookie
    await createSession(user._id);

  } catch (error) {
    console.error("[LOGIN_ERROR]", error);
    return { error: "An unexpected error occurred." };
  }

  // Redirect to admin dashboard on success
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}
