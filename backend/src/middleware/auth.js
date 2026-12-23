// JWT session in an httpOnly cookie + the guard for every /api/admin route.
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from './error.js';

export const COOKIE_NAME = 'portfolio_session';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser can never read the token
    sameSite: env.COOKIE_SAMESITE,
    secure: env.isProd || env.COOKIE_SAMESITE === 'none', // HTTPS-only in production
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}

export const signToken = (user) =>
  jwt.sign({ sub: String(user._id), role: user.role }, env.JWT_SECRET, { expiresIn: '7d', algorithm: 'HS256' });

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export async function requireAdmin(req, _res, next) {
  // CSRF defence: a write request coming from a browser must come from our own site
  const origin = req.get('origin');
  if (!SAFE_METHODS.has(req.method) && origin && !env.CLIENT_URLS.includes(origin)) {
    throw new HttpError(403, 'Origin not allowed');
  }

  // Bearer header (admin panel when the cookie is blocked as third-party, or
  // API tools like Postman/curl), else the httpOnly session cookie
  const header = req.get('authorization') || '';
  const token = (header.startsWith('Bearer ') ? header.slice(7) : '') || req.cookies?.[COOKIE_NAME] || '';
  if (!token) throw new HttpError(401, 'Please sign in');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    throw new HttpError(401, err.name === 'TokenExpiredError' ? 'Your session expired. Please sign in again.' : 'Invalid session');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  if (user.role !== 'admin') throw new HttpError(403, 'Admins only');

  req.user = user;
  next();
}
