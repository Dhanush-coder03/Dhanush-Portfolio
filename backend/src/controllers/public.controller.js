// Read-only endpoints for the public site. Only visible items, sorted by order.
import { Message, PAYLOAD_KEYS, Profile, RESOURCES } from '../models/index.js';
import { HttpError } from '../middleware/error.js';
import { cached } from '../utils/publicCache.js';
import { sendContactEmail } from '../services/mailer.js';

const SORT = { order: 1, createdAt: 1 };

const listVisible = (Model) => Model.find({ visible: true }).sort(SORT);
const toJSON = (docs) => docs.map((d) => d.toJSON());

export async function getProfile(_req, res) {
  const profile = await cached('profile', async () => (await Profile.findOne())?.toJSON() ?? null);
  if (!profile) throw new HttpError(404, 'Profile has not been created yet. Run `npm run seed`.');
  res.json(profile);
}

// GET /api/:resource (episodes, projects, …)
export async function getResource(req, res) {
  const Model = RESOURCES[req.params.resource];
  if (!Model) throw new HttpError(404, `Unknown resource "${req.params.resource}"`);
  res.json(await cached(req.params.resource, async () => toJSON(await listVisible(Model))));
}

// GET /api/all: everything the site needs in one round trip
export async function getAll(_req, res) {
  res.json(await cached('all', buildAll));
}

async function buildAll() {
  const names = Object.keys(RESOURCES);
  const [profile, ...lists] = await Promise.all([Profile.findOne(), ...names.map((n) => listVisible(RESOURCES[n]))]);
  const payload = { profile: profile ? profile.toJSON() : null };
  names.forEach((n, i) => {
    payload[PAYLOAD_KEYS[n]] = toJSON(lists[i]);
  });
  return payload;
}

// POST /api/contact: saved to the admin inbox. `website` is a honeypot field
// hidden from humans; bots that fill it get a fake success and nothing is stored.
export async function postContact(req, res) {
  const { name, email, phone, message, website } = req.body;
  if (website) return res.status(201).json({ ok: true });
  await Message.create({ name, email, phone, message });
  await sendContactEmail({ name, email, phone, message }).catch((err) => {
    console.error('[mail] failed to send contact email:', err.message);
  });
  res.status(201).json({ ok: true });
}
