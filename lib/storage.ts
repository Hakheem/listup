import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DEFAULT_BUCKET = process.env.NEON_STORAGE_BUCKET || "public-assets";

function isNeonStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3
  );
}

function createS3Client() {
  return new S3Client({
    region: process.env.AWS_REGION || "us-east-2",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

/**
 * Uploads an image/file to Neon Object Storage (S3-compatible).
 * Falls back to `public/uploads/<folder>/` in local dev if Neon S3 env vars are not yet set.
 */
export async function uploadPublicAsset(params: {
  file: File;
  folder: string;
}): Promise<{ url: string; storage: "neon" | "local" }> {
  const { file, folder } = params;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const ext = path.extname(file.name || ".png").toLowerCase() || ".png";
  const safeExt = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"].includes(ext)
    ? ext
    : ".png";
  const key = `${folder}/${crypto.randomUUID()}${safeExt}`;

  if (isNeonStorageConfigured()) {
    const s3 = createS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: DEFAULT_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: file.type || "image/png",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    const endpoint = process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, "");
    return {
      url: `${endpoint}/${DEFAULT_BUCKET}/${key}`,
      storage: "neon",
    };
  }

  // Local development fallback until Neon Object Storage env vars are pulled
  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });
  const filename = path.basename(key);
  await writeFile(path.join(uploadDir, filename), buffer);

  return {
    url: `/uploads/${folder}/${filename}`,
    storage: "local",
  };
}
