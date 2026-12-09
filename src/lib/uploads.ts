import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { badRequest } from "./api";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_BYTES = 3 * 1024 * 1024;

// Validate by magic bytes (not the client-supplied MIME type / extension).
function sniff(b: Buffer): { ext: string; mime: string } | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (b.length > 6 && b.subarray(0, 4).toString() === "GIF8") return { ext: "gif", mime: "image/gif" };
  return null;
}
export const MIME_BY_EXT: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

export async function saveImage(file: File) {
  if (file.size > MAX_BYTES) throw badRequest("Image must be 3 MB or smaller");
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) throw badRequest("Only JPG, PNG, WebP or GIF images are allowed");
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${kind.ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/api/uploads/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(name)) return null; // blocks path traversal
  try {
    return await readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return null;
  }
}
