// Building blocks shared by every content model.
import mongoose from 'mongoose';

const { Schema } = mongoose;

// Links must be http(s), mailto, or a site path ('/uploads/..', './images/..').
// Blocks javascript:/data: URLs from ever being saved and rendered as links.
export const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/)|\.\/)/i;
export const url = (max = 500) => ({
  type: String,
  trim: true,
  default: '',
  maxlength: max,
  validate: { validator: (v) => !v || SAFE_URL.test(v), message: 'Must be an http(s) link or a site path' },
});

// { url, publicId, alt, width, height, webpUrl }: publicId identifies the stored file
export const imageSchema = new Schema(
  {
    url: url(1000),
    publicId: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '', maxlength: 200 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    webpUrl: url(1000), // WebP copy generated on upload
  },
  { _id: false },
);

// Tone names the frontend understands (CSS .tone--<name>)
export const TONES = ['red', 'amber', 'blue', 'green', 'purple', 'cyan', 'pink'];

// Adds `order` + `visible` + timestamps, and a clean JSON shape
export function contentPlugin(schema) {
  schema.add({
    order: { type: Number, default: 0, index: true },
    visible: { type: Boolean, default: true, index: true },
  });
  schema.set('timestamps', true);
  schema.set('toJSON', {
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  });
}

// Short helper for the common "trimmed string" field
export const str = (max = 300, extra = {}) => ({ type: String, trim: true, default: '', maxlength: max, ...extra });
