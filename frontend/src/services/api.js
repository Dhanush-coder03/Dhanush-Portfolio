// Small fetch wrapper for the backend API.
//
// VITE_API_URL (frontend/.env) points at the API, e.g. http://localhost:5000/api.
// In development it defaults to that address; in a production build with no
// VITE_API_URL the site simply runs on its local data files (no API calls).
const RAW_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5000/api' : '');
export const API_URL = RAW_URL.replace(/\/+$/, '');
export const hasApi = Boolean(API_URL);
const API_ORIGIN = hasApi ? new URL(API_URL, window.location.href).origin : '';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Admin session token. The httpOnly cookie is the main session, but when the
// site and the API are on different domains (e.g. two *.onrender.com
// addresses) Safari, iPhones, Brave and incognito windows block that cookie as
// "third-party". The same token is then sent as an Authorization header.
// sessionStorage: kept for this tab only, gone when it closes.
const TOKEN_KEY = 'admin-session';
export function setAuthToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked: cookie only */
  }
}
function authHeader(path) {
  if (!path.startsWith('/admin') && !path.startsWith('/auth')) return {};
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

// Fired when an admin request comes back 401 (session expired / signed out elsewhere)
export const UNAUTHORIZED_EVENT = 'admin:unauthorized';

// While a sleeping Render service boots, its proxy answers at once with
// 502/503 (often without CORS headers, so fetch sees a network error) instead
// of holding the request. With `wake`, keep retrying until `timeout` is used up.
const WAKING_STATUS = new Set([0, 502, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(path, opts = {}) {
  if (!opts.wake || !opts.timeout) return request(path, opts);
  const deadline = Date.now() + opts.timeout;
  for (;;) {
    const left = deadline - Date.now();
    try {
      return await request(path, { ...opts, timeout: left });
    } catch (err) {
      const timedOut = err.message === 'Request timed out';
      if (timedOut || !WAKING_STATUS.has(err.status) || opts.signal?.aborted || deadline - Date.now() < 4000) throw err;
      await sleep(3000);
    }
  }
}

async function request(path, { method = 'GET', body, signal, timeout = 0, notifyUnauthorized = true } = {}) {
  if (!hasApi) throw new ApiError(0, 'No API configured');
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);
  const timer = timeout ? setTimeout(() => controller.abort(), timeout) : null;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      credentials: 'include', // send the admin session cookie
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...authHeader(path) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    throw new ApiError(0, err.name === 'AbortError' ? 'Request timed out' : 'Cannot reach the server');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && notifyUnauthorized) window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    throw new ApiError(response.status, data?.error || `Request failed (${response.status})`, data?.details);
  }
  return data;
}

// Multipart upload with progress (fetch can't report upload progress, XHR can)
export function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', API_URL + path);
    xhr.withCredentials = true;
    Object.entries(authHeader(path)).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.responseType = 'json';
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const data = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      if (xhr.status === 401) window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      reject(new ApiError(xhr.status, data?.error || `Upload failed (${xhr.status})`, data?.details));
    };
    xhr.onerror = () => reject(new ApiError(0, 'Cannot reach the server'));
    xhr.send(formData);
  });
}

// Turns stored URLs into something the browser can load:
//   "/uploads/x.png"  -> served by the API          (http://localhost:5000/uploads/x.png)
//   "./images/a.svg"  -> a file in frontend/public   (/images/a.svg)
//   "https://…"       -> unchanged (Cloudinary etc.)
export function assetUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return API_ORIGIN + url;
  if (url.startsWith('./')) return import.meta.env.BASE_URL + url.slice(2);
  return url;
}

// Public endpoints
export const fetchAll = (opts) => api('/all', { timeout: 6000, ...opts });
export const sendContact = (body) => api('/contact', { method: 'POST', body, timeout: 10000 });
