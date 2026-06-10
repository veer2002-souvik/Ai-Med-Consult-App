/**
 * SATTVA DENTALS — Cloudinary Helpers
 *
 * Server-side Cloudinary upload using the REST API.
 * No SDK dependency — uses fetch with signed uploads.
 */

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

/**
 * Upload an image buffer to Cloudinary.
 *
 * @param fileBuffer - The image file as a Buffer
 * @param fileName - Original filename for reference
 * @returns Cloudinary upload result with secure_url
 */
export async function uploadToCloudinary(
  fileBuffer: ArrayBuffer,
  fileName: string
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  // Generate signature for signed upload
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "SATTVA DENTALS/assessments";

  // Build the string to sign (alphabetical parameter order)
  const signatureString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;

  // Create SHA-1 signature using Web Crypto API
  const encoder = new TextEncoder();
  const data = encoder.encode(signatureString);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const signature = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

  // Build form data for upload
  const formData = new FormData();
  const blob = new Blob([fileBuffer], { type: "image/jpeg" });
  formData.append("file", blob, fileName);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp.toString());
  formData.append("signature", signature);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Cloudinary upload failed: ${errorText}`);
  }

  return response.json();
}
