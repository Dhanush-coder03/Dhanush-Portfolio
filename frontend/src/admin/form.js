// Generic form helpers driven by the field configs in resourceConfig.js.
const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/)|\.\/)\S*$/i;

function emptyValue(f) {
  if (f.default !== undefined) return f.default;
  if (f.type === 'list' || f.type === 'sublist') return [];
  if (f.type === 'toggle') return false;
  return '';
}

export const blankFor = (fields) => Object.fromEntries(fields.map((f) => [f.key, emptyValue(f)]));

// API item -> form state (only the configured fields)
export function toForm(fields, item = {}) {
  const out = {};
  for (const f of fields) {
    const v = item[f.key];
    if (f.type === 'number') out[f.key] = v === null || v === undefined ? '' : String(v);
    else if (f.type === 'lines') out[f.key] = (v ?? []).join('\n');
    else if (f.type === 'list') out[f.key] = Array.isArray(v) ? v : [];
    else if (f.type === 'toggle') out[f.key] = Boolean(v ?? f.default);
    else if (f.type === 'sublist') out[f.key] = (v ?? []).map((row) => toForm(f.fields, row));
    else out[f.key] = v ?? emptyValue(f);
  }
  return out;
}

// form state -> request body
export function toPayload(fields, form) {
  const out = {};
  for (const f of fields) {
    const v = form[f.key];
    if (f.type === 'number') out[f.key] = v === '' ? null : Number(v);
    else if (f.type === 'lines') out[f.key] = v.split('\n').map((s) => s.trim()).filter(Boolean);
    else if (f.type === 'sublist') out[f.key] = v.map((row) => toPayload(f.fields, row));
    else if (typeof v === 'string') out[f.key] = v.trim();
    else out[f.key] = v;
  }
  return out;
}

// -> { 'title': 'Required', 'skills.0.name': 'Required', … }
export function validateForm(fields, form, prefix = '') {
  const errors = {};
  for (const f of fields) {
    const path = prefix + f.key;
    const v = form[f.key];
    if (f.type === 'sublist') {
      v.forEach((row, i) => Object.assign(errors, validateForm(f.fields, row, `${path}.${i}.`)));
      continue;
    }
    const str = typeof v === 'string' ? v.trim() : v;
    if (f.required && (str === '' || str === undefined || (Array.isArray(str) && !str.length))) {
      errors[path] = `${f.label} is required`;
    } else if (f.type === 'url' && str && !SAFE_URL.test(str)) {
      errors[path] = 'Must be a full link starting with https://';
    } else if (f.type === 'number' && str !== '') {
      const n = Number(str);
      if (!Number.isFinite(n)) errors[path] = 'Must be a number';
      else if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) errors[path] = `Must be between ${f.min} and ${f.max}`;
    } else if (f.maxLength && typeof str === 'string' && str.length > f.maxLength) {
      errors[path] = `Max ${f.maxLength} characters`;
    } else if (f.type === 'lines' && f.maxItemLength && str.split('\n').some((l) => l.trim().length > f.maxItemLength)) {
      errors[path] = `Each line can be at most ${f.maxItemLength} characters`;
    }
  }
  return errors;
}

export const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
