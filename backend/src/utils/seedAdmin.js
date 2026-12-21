// npm run seed:admin              creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD in .env
//                                 (re-running with the same email just updates the password)
// npm run seed:admin -- --replace removes any other admin account first
// There is only ever one admin and no public sign-up route.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/index.js';

const REPLACE = process.argv.includes('--replace');

async function main() {
  const email = env.ADMIN_EMAIL.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Set ADMIN_EMAIL in .env to a valid email');
  if (password.length < 12) throw new Error('ADMIN_PASSWORD in .env must be at least 12 characters');

  await connectDB(env.MONGODB_URI);

  const others = await User.find({ email: mongoose.trusted({ $ne: email }) }).select('email');
  if (others.length && !REPLACE) {
    throw new Error(
      `Another admin already exists (${others.map((u) => u.email).join(', ')}). ` +
        'Run `npm run seed:admin -- --replace` to replace it.',
    );
  }
  if (others.length) {
    await User.deleteMany({ email: mongoose.trusted({ $ne: email }) });
    console.log(`[admin] removed ${others.length} other admin account(s)`);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[admin] password updated for ${email}`);
  } else {
    await User.create({ email, passwordHash, role: 'admin' });
    console.log(`[admin] created admin ${email}`);
  }
  console.log('[admin] tip: you can now delete ADMIN_PASSWORD from .env; it is only needed for this command');
}

main()
  .catch((err) => {
    console.error('[admin] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
