import crypto from "crypto";

const UPLOAD_FOLDER = "library/books";

export interface UploadSignature {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export class UploadService {
  generateSignature(): UploadSignature {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error("Cloudinary is not configured on the server.");
    }

    const timestamp = Math.round(Date.now() / 1000);
    // Params must be sorted alphabetically, joined by "&", then the secret appended.
    const toSign = `folder=${UPLOAD_FOLDER}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(toSign + apiSecret)
      .digest("hex");

    return { signature, timestamp, apiKey, cloudName, folder: UPLOAD_FOLDER };
  }
}

export default new UploadService();
