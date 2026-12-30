import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { putObject } from "./storage";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 30 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
const WIDTHS = [480, 960, 1600, 2400];

export type StoredFile = { key: string; mimeType: string; size: number; width: number | null; height: number | null; widths: number[] };

/** Where to write: by default, the upload folder under a new random key. The seed writes into public/ instead. */
type Target = { name: string; put: typeof putObject };

/** Validates the real file contents (not the declared type) and writes it. */
export async function storeUpload(data: Buffer, declaredType: string, target?: Target): Promise<StoredFile> {
  const put = target?.put ?? putObject;
  if (declaredType === "application/pdf") {
    if (data.length > MAX_DOCUMENT_BYTES) throw new Error("Documents must be 20 MB or smaller.");
    if (data.subarray(0, 5).toString("latin1") !== "%PDF-") throw new Error("That file is not a valid PDF.");
    const key = target ? `site/${target.name}.pdf` : `documents/${randomUUID()}.pdf`;
    await put(key, data);
    return { key, mimeType: "application/pdf", size: data.length, width: null, height: null, widths: [] };
  }

  if (data.length > MAX_IMAGE_BYTES) throw new Error("Images must be 30 MB or smaller.");
  const meta = await sharp(data, { limitInputPixels: 80_000_000 })
    .metadata()
    .catch(() => null);
  if (!meta?.width || !meta.height || !["jpeg", "png", "webp", "heif"].includes(meta.format ?? "")) {
    throw new Error("Upload a JPEG, PNG, WebP or AVIF image.");
  }

  // EXIF orientations 5-8 swap the sides.
  const rotated = (meta.orientation ?? 1) >= 5;
  const sourceWidth = rotated ? meta.height : meta.width;
  const sourceHeight = rotated ? meta.width : meta.height;
  const largest = Math.min(sourceWidth, WIDTHS[WIDTHS.length - 1]);
  const widths = [...WIDTHS.filter((w) => w < largest), largest];

  const key = target ? `site/${target.name}` : `media/${randomUUID()}`;
  let size = 0;
  for (const width of widths) {
    // sharp drops EXIF (including GPS) unless asked to keep it.
    const output = await sharp(data, { limitInputPixels: 80_000_000 }).rotate().resize({ width }).webp({ quality: 80 }).toBuffer();
    await put(`${key}/${width}.webp`, output);
    size = output.length;
  }

  return { key, mimeType: "image/webp", size, width: largest, height: Math.round((sourceHeight * largest) / sourceWidth), widths };
}
