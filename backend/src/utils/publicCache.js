// Tiny in-memory cache for the public read endpoints ("cached lightly").
// Entries live for 60s, and every successful admin write clears everything,
// so edits are visible on the site immediately.
const TTL_MS = 60 * 1000;
const store = new Map();

export async function cached(key, compute) {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = await compute();
  store.set(key, { value, at: Date.now() });
  return value;
}

export function invalidatePublicCache() {
  store.clear();
}

// Express middleware for /api/admin: clear the cache after any successful write
export function invalidateOnWrite(req, res, next) {
  if (req.method !== 'GET') {
    res.on('finish', () => {
      if (res.statusCode < 400) invalidatePublicCache();
    });
  }
  next();
}
