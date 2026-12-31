import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "./prisma";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
]);

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB per file

export async function saveUploadedFile(file: File, userId: string) {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("نوع الملف غير مدعوم. يُسمح بالصور (JPG, PNG, WebP, GIF, SVG) وملفات MP4 فقط.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("حجم الملف يتجاوز الحد الأقصى المسموح به (20 ميجابايت).");
  }

  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const ext = path.extname(file.name) || `.${file.type.split("/")[1] || "bin"}`;
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let publicUrl = `/uploads/${folder}/${uniqueName}`;
  let storageProvider = "local";

  if (process.env.VERCEL === "1") {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error("على استضافة Vercel المجانية، الحد الأقصى لحجم الصورة 4 ميجابايت.");
    }
    publicUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    storageProvider = "vercel-inline";
  } else {
    const targetDir = path.join(UPLOAD_ROOT, folder);
    await fs.mkdir(targetDir, { recursive: true });
    const filePath = path.join(targetDir, uniqueName);
    await fs.writeFile(filePath, buffer);
  }

  const record = await prisma.media.create({
    data: {
      filename: `${folder}/${uniqueName}`,
      originalName: file.name,
      url: publicUrl,
      mimeType: file.type,
      size: file.size,
      storageProvider,
      uploadedById: userId,
    },
  });

  return record;
}

export async function deleteStoredFile(mediaId: string) {
  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) return null;

  const fullPath = path.join(UPLOAD_ROOT, media.filename);
  try {
    await fs.unlink(fullPath);
  } catch {
    // Ignore if file already removed from disk
  }

  await prisma.media.delete({ where: { id: mediaId } });
  return media;
}

export async function getStorageStats() {
  const agg = await prisma.media.aggregate({
    _sum: { size: true },
    _count: { id: true },
  });
  const usedBytes = agg._sum.size || 0;
  const maxMb = Number(process.env.STORAGE_MAX_MB || "5120"); // 5 GB default
  const maxBytes = maxMb * 1024 * 1024;
  return {
    usedBytes,
    maxBytes,
    fileCount: agg._count.id,
    usedPercent: Math.min(100, Math.round((usedBytes / maxBytes) * 1000) / 10),
  };
}
