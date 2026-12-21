// Re-encodes every uploaded image with sharp:
//   • verifies the bytes really are JPEG/PNG/WebP (the browser's mimetype is not trusted)
//   • auto-rotates from EXIF, then strips ALL metadata (EXIF, GPS, camera info)
//   • max width 1600px (never upscales)
//   • JPEG -> JPEG q82, WebP -> WebP q82, PNG -> PNG (lossless, transparency kept:
//     important for the cut-out hero portrait)
//   • always also produces a WebP copy (q82, transparency kept) for <picture>
import sharp from 'sharp';
import { HttpError } from '../middleware/error.js';

export const MAX_WIDTH = 1600;
export const QUALITY = 82;
const ALLOWED = new Set(['jpeg', 'png', 'webp']);

export async function processImage(buffer) {
  let meta;
  try {
    meta = await sharp(buffer).metadata();
  } catch {
    throw new HttpError(415, 'The file is not a valid image');
  }
  if (!ALLOWED.has(meta.format)) throw new HttpError(415, 'Only JPEG, PNG or WebP images are allowed');

  // sharp drops metadata unless .keepMetadata()/.withMetadata() is called, which we never do
  const base = sharp(buffer, { failOn: 'error' }).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true });

  const encoders = {
    jpeg: (s) => s.jpeg({ quality: QUALITY, mozjpeg: true }),
    png: (s) => s.png({ compressionLevel: 9, effort: 7 }),
    webp: (s) => s.webp({ quality: QUALITY, alphaQuality: 100 }),
  };

  try {
    const ext = meta.format === 'jpeg' ? 'jpg' : meta.format;
    const main = await encoders[meta.format](base.clone()).toBuffer({ resolveWithObject: true });
    const webp = meta.format === 'webp' ? null : await encoders.webp(base.clone()).toBuffer();
    return {
      ext,
      mime: `image/${meta.format}`,
      buffer: main.data,
      width: main.info.width,
      height: main.info.height,
      hasAlpha: Boolean(main.info.channels === 4),
      webpBuffer: webp, // null when the original is already WebP
    };
  } catch {
    throw new HttpError(415, 'The image could not be processed (corrupt file?)');
  }
}

// "%PDF-" signature check: a renamed .exe won't pass as a resume
export function assertPdf(buffer) {
  if (!buffer || buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new HttpError(415, 'The file is not a valid PDF');
  }
}
