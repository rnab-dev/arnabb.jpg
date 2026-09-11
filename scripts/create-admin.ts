import * as readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { connectToDatabase } from "../lib/db/mongoose";
import { AdminUser } from "../lib/db/models/AdminUser";
import { hashPassword } from "../lib/auth/password";

async function main() {
  console.log("TRAILS OF LIGHT - Admin Creation Utility");
  
  // Use readline for interactive prompt
  const rl = readline.createInterface({ input, output });

  try {
    const email = await rl.question("Admin Email: ");
    if (!email || !email.includes("@")) {
      console.error("Invalid email address.");
      process.exit(1);
    }

    const password = await rl.question("Admin Password (will be hidden): ");
    
    if (password.length < 8) {
      console.error("Password must be at least 8 characters long.");
      process.exit(1);
    }

    console.log("Connecting to database...");
    await connectToDatabase();

    const existingAdmin = await AdminUser.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      console.error(`Admin user with email ${email} already exists.`);
      process.exit(1);
    }

    console.log("Hashing password...");
    const passwordHash = await hashPassword(password);

    console.log("Creating admin user...");
    await AdminUser.create({
      email: email.toLowerCase(),
      passwordHash,
      role: "admin",
      status: "ACTIVE",
    });

    console.log(`Successfully created admin user: ${email}`);
  } catch (error) {
    console.error("Failed to create admin:", error);
    process.exit(1);
  } finally {
    rl.close();
    process.exit(0);
  }
}

main();
