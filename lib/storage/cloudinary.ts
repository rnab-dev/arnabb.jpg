import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

// Initialize Cloudinary SDK
// Requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Uploads an image buffer to Cloudinary.
 * Preserves original format for maximum quality but limits maximum dimension to 2560px.
 * Delivery format optimization (WebP/AVIF) should be handled via dynamic Next.js/Cloudinary URLs.
 */
export async function uploadImage(
  buffer: Buffer,
  originalFilename?: string,
  options?: { public_id?: string; overwrite?: boolean }
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const uploadOptions: any = {
      folder: "portfolio/photos",
      transformation: [{ width: 2560, crop: "limit" }],
    };
    if (options?.public_id) {
      uploadOptions.public_id = options.public_id;
    }
    if (options?.overwrite !== undefined) {
      uploadOptions.overwrite = options.overwrite;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error("Cloudinary upload failed with no result"));
        }
        resolve(result);
      }
    );

    import("stream").then(({ Readable }) => {
      Readable.from(buffer).pipe(uploadStream);
    }).catch(reject);
  });
}

/**
 * Deletes an image from Cloudinary using its unique public_id.
 * This should be restricted to authenticated Admin server contexts.
 */
export async function deleteImage(publicId: string): Promise<any> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(publicId, (error, result) => {
      if (error) {
        return reject(error);
      }
      resolve(result);
    });
  });
}
