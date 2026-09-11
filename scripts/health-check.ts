import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { connectToDatabase } from "../lib/db/mongoose";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function healthCheck() {
  let dbOk = false;
  let cloudOk = false;

  console.log("Testing MongoDB Connection...");
  try {
    const mongoose = await connectToDatabase();
    if (mongoose.connection.readyState === 1) {
      console.log("✅ MongoDB Connection: PASS");
      dbOk = true;
    } else {
      console.error("❌ MongoDB Connection: FAIL (Not connected)");
    }
  } catch (error: any) {
    console.error("❌ MongoDB Connection: FAIL", error.message);
  }

  console.log("\nTesting Cloudinary Connection...");
  try {
    const pingResult = await cloudinary.api.ping();
    if (pingResult.status === "ok") {
      console.log("✅ Cloudinary Connection: PASS");
      cloudOk = true;
    } else {
      console.error("❌ Cloudinary Connection: FAIL", pingResult);
    }
  } catch (error: any) {
    console.error("❌ Cloudinary Connection: FAIL", error.message);
  }

  if (!dbOk || !cloudOk) {
    process.exit(1);
  }
}

healthCheck()
  .then(() => {
    console.log("\nHealth check completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Health check failed", err);
    process.exit(1);
  });
