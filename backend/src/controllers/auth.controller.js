// Login / logout / current user. There is intentionally no register route:
// the single admin account is created with `npm run seed:admin`.
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

// Compared against when the email is unknown, so a wrong email and a wrong
// password take the same time (no account enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 12);

const publicUser = (u) => ({ id: String(u._id), email: u.email, role: u.role });

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Invalid email or password');

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  // Also returned for browsers that block the cookie as third-party (site and
  // API on different domains); the admin sends it back as a Bearer header.
  res.json({ user: publicUser(user), token });
}

export function logout(_req, res) {
  const { maxAge, ...opts } = cookieOptions(); // eslint-disable-line no-unused-vars
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
