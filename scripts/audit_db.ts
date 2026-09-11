import dotenv from "dotenv";
import mongoose from "mongoose";
import Photo from "../lib/db/models/Photo";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function audit() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
      console.log("MONGODB_URI not found");
      process.exit(1);
    }
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connection: SUCCESS");

    const count = await Photo.countDocuments();
    console.log(`Photo documents present: ${count}`);

    if (count > 0) {
      const sample = await Photo.findOne();
      console.log("Sample photo fields:", Object.keys(sample?.toObject() || {}));
      
      const publishedCount = await Photo.countDocuments({ status: "PUBLISHED" });
      console.log(`Published photos: ${publishedCount}`);
      
      const draftCount = await Photo.countDocuments({ status: "DRAFT" });
      console.log(`Draft photos: ${draftCount}`);

      const projectTrailNull = await Photo.countDocuments({ projectId: null, trailId: null });
      console.log(`Photos with null projectId/trailId: ${projectTrailNull}`);

      const cloudinaryExample = await Photo.findOne({ src: { $regex: 'cloudinary' } });
      console.log("Has Cloudinary URL:", cloudinaryExample ? "YES" : "NO");
      if (cloudinaryExample) {
        console.log("Sample Cloudinary URL:", cloudinaryExample.src);
      }
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error("MongoDB Error:", error);
    process.exit(1);
  }
}

audit();
