// Swappable file storage. The rest of the app only calls:
//   saveImage(processed) -> { url, publicId, width, height, webpUrl }
//   saveFile(buffer, { ext, mime }) -> { url, publicId }
//   removeFile(publicId)
// Driver is picked from .env (STORAGE_DRIVER, or automatically Cloudinary when
// CLOUDINARY_URL / CLOUDINARY_* are set). No code change is needed to switch.
//
// publicId format: "local:<name>.<ext>" or "cloudinary:<image|raw>:<id>"
import { randomBytes, createHash } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/error.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const randomName = () => randomBytes(16).toString('hex'); // never trust the user's file name

// ---------------------------------------------------------------- local disk
const LOCAL_ID = /^local:([a-f0-9]{24,32})\.(png|jpg|webp|pdf)$/;

const local = {
  async saveImage(img) {
    await mkdir(UPLOADS_DIR, { recursive: true });
    const name = randomName();
    await writeFile(path.join(UPLOADS_DIR, `${name}.${img.ext}`), img.buffer);
    if (img.webpBuffer) await writeFile(path.join(UPLOADS_DIR, `${name}.webp`), img.webpBuffer);
    return {
      url: `/uploads/${name}.${img.ext}`,
      webpUrl: `/uploads/${name}.webp`,
      publicId: `local:${name}.${img.ext}`,
      width: img.width,
      height: img.height,
    };
  },
  async saveFile(buffer, { ext }) {
    await mkdir(UPLOADS_DIR, { recursive: true });
    const name = randomName();
    await writeFile(path.join(UPLOADS_DIR, `${name}.${ext}`), buffer);
    return { url: `/uploads/${name}.${ext}`, publicId: `local:${name}.${ext}` };
  },
  async removeFile(publicId) {
    const m = publicId.match(LOCAL_ID); // strict pattern: no path traversal possible
    if (!m) return;
    const [, name, ext] = m;
    const files = ext === 'pdf' ? [`${name}.pdf`] : [`${name}.${ext}`, `${name}.webp`];
    await Promise.all(files.map((f) => unlink(path.join(UPLOADS_DIR, f)).catch(() => {})));
  },
};

// ---------------------------------------------------------------- Cloudinary
// Uses Cloudinary's signed REST API directly, so there's no extra SDK dependency.
const cloudinary = {
  sign(params) {
    const toSign = Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join('&');
    return createHash('sha1').update(toSign + env.CLOUDINARY.apiSecret).digest('hex');
  },
  async call(resourceType, action, params, file) {
    const signed = { ...params, timestamp: Math.floor(Date.now() / 1000) };
    const form = new FormData();
    if (file) form.append('file', new Blob([file.buffer], { type: file.mime }));
    for (const [k, v] of Object.entries(signed)) form.append(k, String(v));
    form.append('api_key', env.CLOUDINARY.apiKey);
    form.append('signature', this.sign(signed));
    const res = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY.cloudName}/${resourceType}/${action}`, {
      method: 'POST',
      body: form,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new HttpError(502, `Cloudinary ${action} failed: ${json.error?.message || res.status}`);
    return json;
  },
  async saveImage(img) {
    const r = await this.call('image', 'upload', { folder: env.CLOUDINARY.folder, public_id: randomName() }, img);
    return {
      url: r.secure_url,
      webpUrl: r.secure_url.replace('/upload/', '/upload/f_webp,q_82/'),
      publicId: `cloudinary:image:${r.public_id}`,
      width: r.width,
      height: r.height,
    };
  },
  async saveFile(buffer, { ext, mime }) {
    const r = await this.call('raw', 'upload', { folder: env.CLOUDINARY.folder, public_id: `${randomName()}.${ext}` }, { buffer, mime });
    return { url: r.secure_url, publicId: `cloudinary:raw:${r.public_id}` };
  },
  async removeFile(publicId) {
    const m = publicId.match(/^cloudinary:(image|raw):(.+)$/);
    if (!m) return;
    await this.call(m[1], 'destroy', { public_id: m[2] }).catch((e) => console.warn('[storage]', e.message));
  },
};

const driver = env.STORAGE_DRIVER === 'cloudinary' ? cloudinary : local;
console.log(`[storage] using ${env.STORAGE_DRIVER} driver`);

export const saveImage = (img) => driver.saveImage(img);
export const saveFile = (buffer, opts) => driver.saveFile(buffer, opts);

// Removes a file whichever driver stored it (works across a driver switch)
export async function removeFile(publicId) {
  if (!publicId) return;
  if (publicId.startsWith('local:')) return local.removeFile(publicId);
  if (publicId.startsWith('cloudinary:') && env.STORAGE_DRIVER === 'cloudinary') return cloudinary.removeFile(publicId);
}

// Every stored file referenced by a document: image objects ({ publicId }) and
// plain local upload URLs such as profile.resumePdf ("/uploads/<name>.pdf")
export function collectFileIds(value, found = new Set()) {
  if (typeof value === 'string') {
    const m = value.match(/^\/uploads\/([a-f0-9]{24,32}\.(?:png|jpg|webp|pdf))$/);
    if (m && !m[1].endsWith('.webp')) found.add(`local:${m[1]}`);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectFileIds(v, found));
  } else if (value && typeof value === 'object') {
    if (typeof value.publicId === 'string' && value.publicId) found.add(value.publicId);
    for (const [k, v] of Object.entries(value)) if (k !== 'publicId' && k !== '_id') collectFileIds(v, found);
  }
  return found;
}

// After an edit/delete: remove files the document no longer references
export async function removeUnreferenced(before, after = null) {
  const keep = after ? collectFileIds(after) : new Set();
  const gone = [...collectFileIds(before)].filter((id) => !keep.has(id));
  await Promise.all(gone.map(removeFile));
  return gone;
}
