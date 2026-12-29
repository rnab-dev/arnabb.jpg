import { imageMime, validUploadResult } from "../../../../lib/media/upload-validation";
import { NextResponse } from "next/server";
import { uploadImage } from "../../../../lib/storage/cloudinary";
import { verifySession } from "../../../../lib/auth/session";

// Limit uploads to 15MB
const MAX_FILE_SIZE = 15 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const user = await verifySession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided in the request." },
        { status: 400 }
      );
    }

    // Validate MIME type to ensure only images are accepted
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Must be an image." },
        { status: 400 }
      );
    }

    // Enforce file size limit
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File exceeds the maximum upload size of 15MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (imageMime(buffer) !== file.type) return NextResponse.json({ error: "Image content does not match its declared type." }, { status: 400 });

    // Pipe the buffer to Cloudinary
    const result = await uploadImage(buffer, file.name);

    if (!validUploadResult(result)) throw new Error("Invalid storage response; asset retained for reconciliation.");

    // Return the specific metadata Mongoose will eventually need
    return NextResponse.json(
      {
        secure_url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
        original_filename: file.name,
      },
      { status: 200 }
    );
  } catch (error: any) {
    // Log the actual error securely on the server
    console.error("[UPLOAD_API_ERROR]", error);

    // Prevent exposing Cloudinary internal secrets to the client
    return NextResponse.json(
      { error: "Failed to process and upload the image to storage." },
      { status: 500 }
    );
  }
}
