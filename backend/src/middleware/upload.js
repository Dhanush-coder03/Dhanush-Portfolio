// Multipart parsing for uploads. Files stay in memory (max 5 MB) and are
// never written as-is: images are re-encoded by sharp, PDFs are checked
// for a real PDF signature before the storage service saves them.
import multer from 'multer';
import { HttpError } from './error.js';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']); // SVG deliberately not allowed

const make = (field, accept, message) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 5, fieldSize: 1024 },
    fileFilter: (_req, file, cb) => (accept(file) ? cb(null, true) : cb(new HttpError(415, message))),
  }).single(field);

export const uploadImage = make('image', (f) => IMAGE_TYPES.has(f.mimetype), 'Only JPEG, PNG or WebP images are allowed');
export const uploadPdf = make('file', (f) => f.mimetype === 'application/pdf', 'Only PDF files are allowed');

export function requireFile(req, _res, next) {
  if (!req.file) throw new HttpError(400, 'No file received (use multipart/form-data)');
  next();
}
