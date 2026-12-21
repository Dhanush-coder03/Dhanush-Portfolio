// Admin account(s). Created only by `npm run seed:admin`; no public sign-up.
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin'], default: 'admin' },
  },
  { timestamps: true, versionKey: false },
);

export const User = mongoose.model('User', userSchema);
