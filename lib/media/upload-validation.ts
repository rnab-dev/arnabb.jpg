export function imageMime(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return "image/png";
  if (buffer.subarray(0,4).toString() === "RIFF" && buffer.subarray(8,12).toString() === "WEBP") return "image/webp";
  return null;
}
export function validUploadResult(result: { public_id?: string; secure_url?: string; width?: number; height?: number }): boolean {
  return typeof result.public_id === "string" && /^portfolio\/photos\/[a-zA-Z0-9_-]+$/.test(result.public_id)
    && typeof result.secure_url === "string" && result.secure_url.startsWith("https://res.cloudinary.com/")
    && Number.isSafeInteger(result.width) && result.width > 0 && Number.isSafeInteger(result.height) && result.height > 0;
}
