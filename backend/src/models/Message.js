// Contact form submissions (admin inbox).
import mongoose from 'mongoose';
import { str } from './shared.js';

const messageSchema = new mongoose.Schema(
  {
    name: str(120, { required: true }),
    email: str(200, { required: true, lowercase: true }),
    phone: str(30, { default: '' }),
    message: str(5000, { required: true }),
    read: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  },
);

export const Message = mongoose.model('Message', messageSchema);
