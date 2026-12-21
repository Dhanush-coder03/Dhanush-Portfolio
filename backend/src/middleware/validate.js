// Input hygiene for every write route:
//   sanitize        strips $operators / dotted / prototype keys from req.body (NoSQL injection)
//   validate(z)     checks a body/params/query against a zod schema -> clean 400 errors
//   contentBody     for CRUD writes: body must be an object, server-owned fields removed;
//                   field types/lengths/enums/links are then enforced by the Mongoose models
import { z } from 'zod';
import { HttpError } from './error.js';

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function clean(value, depth = 0) {
  if (depth > 20) throw new HttpError(400, 'Request body is nested too deeply');
  if (Array.isArray(value)) return value.map((v) => clean(v, depth + 1));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, v] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || BLOCKED_KEYS.has(key)) continue;
      out[key] = clean(v, depth + 1);
    }
    return out;
  }
  return value;
}

export function sanitize(req, _res, next) {
  if (req.body && typeof req.body === 'object') req.body = clean(req.body);
  next();
}

const issuesOf = (error) => error.issues.map((i) => ({ field: i.path.join('.') || '(body)', message: i.message }));

export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) throw new HttpError(400, 'Validation failed', issuesOf(result.error));
    if (source === 'body') req.body = result.data;
    else req.valid = { ...req.valid, [source]: result.data };
    next();
  };

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const validateId = validate(z.object({ id: objectId }).loose(), 'params');

const SERVER_FIELDS = ['_id', 'id', 'createdAt', 'updatedAt', '__v'];

export function contentBody(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send a JSON object (Content-Type: application/json)');
  }
  for (const key of SERVER_FIELDS) delete body[key];
  next();
}
