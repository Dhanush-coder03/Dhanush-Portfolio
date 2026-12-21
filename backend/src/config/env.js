// Loads .env and validates every variable once, at startup.
// The app refuses to start with missing or unsafe settings.
import 'dotenv/config';

const errors = [];
const raw = process.env;

const NODE_ENV = raw.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

const PORT = Number(raw.PORT || 5000);
if (!Number.isInteger(PORT) || PORT <= 0) errors.push('PORT must be a positive integer');

const MONGODB_URI = raw.MONGODB_URI;
if (!MONGODB_URI || !/^mongodb(\+srv)?:\/\//.test(MONGODB_URI)) {
  errors.push('MONGODB_URI must be a mongodb:// or mongodb+srv:// connection string');
}

const JWT_SECRET = raw.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET === 'change-me') {
  errors.push('JWT_SECRET must be set to a long random value (see .env.example)');
} else if (JWT_SECRET.length < 32) {
  errors.push('JWT_SECRET must be at least 32 characters');
}

const CLIENT_URLS = (raw.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Auth cookie: 'lax' when site + API share a domain; 'none' (always secure)
// when the frontend and API live on different domains in production.
const COOKIE_SAMESITE = (raw.COOKIE_SAMESITE || 'lax').toLowerCase();
if (!['lax', 'strict', 'none'].includes(COOKIE_SAMESITE)) errors.push('COOKIE_SAMESITE must be lax, strict or none');

// File storage: local disk by default; Cloudinary when its credentials are set.
// Accepts CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud> or the three vars.
const cld = { cloudName: raw.CLOUDINARY_CLOUD_NAME, apiKey: raw.CLOUDINARY_API_KEY, apiSecret: raw.CLOUDINARY_API_SECRET };
if (raw.CLOUDINARY_URL) {
  const m = raw.CLOUDINARY_URL.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (m) [, cld.apiKey, cld.apiSecret, cld.cloudName] = m;
  else errors.push('CLOUDINARY_URL must look like cloudinary://<api_key>:<api_secret>@<cloud_name>');
}
const hasCloudinary = Boolean(cld.cloudName && cld.apiKey && cld.apiSecret);
const STORAGE_DRIVER = (raw.STORAGE_DRIVER || (hasCloudinary ? 'cloudinary' : 'local')).toLowerCase();
if (!['local', 'cloudinary'].includes(STORAGE_DRIVER)) errors.push('STORAGE_DRIVER must be local or cloudinary');
if (STORAGE_DRIVER === 'cloudinary' && !hasCloudinary) errors.push('STORAGE_DRIVER=cloudinary needs Cloudinary credentials');

if (errors.length) {
  console.error(`\n[env] Invalid configuration:\n  - ${errors.join('\n  - ')}\n`);
  process.exit(1);
}

export const env = Object.freeze({
  NODE_ENV,
  isProd,
  PORT,
  MONGODB_URI,
  JWT_SECRET,
  CLIENT_URLS,
  ADMIN_EMAIL: raw.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: raw.ADMIN_PASSWORD || '',
  COOKIE_SAMESITE,
  STORAGE_DRIVER,
  CLOUDINARY: Object.freeze({ ...cld, folder: raw.CLOUDINARY_FOLDER || 'portfolio' }),
  SMTP: Object.freeze({
    host: raw.SMTP_HOST || 'smtp.gmail.com',
    port: Number(raw.SMTP_PORT || 465),
    user: raw.SMTP_USER || '',
    pass: raw.SMTP_PASS || '',
    to: raw.CONTACT_TO_EMAIL || raw.SMTP_USER || 'dhanusjd@gmail.com',
  }),
});
