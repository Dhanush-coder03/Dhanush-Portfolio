// Admin CRUD. One generic set of handlers serves every list resource
// (episodes, projects, …) via the RESOURCES registry, plus the profile
// singleton, the contact inbox, uploads and dashboard stats.
import mongoose from 'mongoose';
import { Message, Profile, RESOURCES } from '../models/index.js';
import { HttpError } from '../middleware/error.js';
import { assertPdf, processImage } from '../utils/imageProcessing.js';
import { removeUnreferenced, saveFile, saveImage } from '../services/storage.js';

const SORT = { order: 1, createdAt: 1 };

function modelFor(req) {
  const Model = RESOURCES[req.params.resource];
  if (!Model) throw new HttpError(404, `Unknown resource "${req.params.resource}"`);
  return Model;
}

async function findOr404(Model, id) {
  const doc = await Model.findById(id);
  if (!doc) throw new HttpError(404, 'Item not found');
  return doc;
}

// ------------------------------------------------------------- list resources
export async function list(req, res) {
  const docs = await modelFor(req).find().sort(SORT); // hidden items included
  res.json(docs.map((d) => d.toJSON()));
}

export async function create(req, res) {
  const Model = modelFor(req);
  if (req.body.order === undefined) {
    const last = await Model.findOne().sort({ order: -1 }).select('order');
    req.body.order = last ? last.order + 1 : 0; // new items go to the end
  }
  const doc = await Model.create(req.body);
  res.status(201).json(doc.toJSON());
}

export async function update(req, res) {
  const doc = await findOr404(modelFor(req), req.params.id);
  const before = doc.toObject();
  doc.set(req.body);
  await doc.save(); // full schema validation + updatedAt
  await removeUnreferenced(before, doc.toObject()); // replaced/removed images are deleted
  res.json(doc.toJSON());
}

export async function remove(req, res) {
  const doc = await findOr404(modelFor(req), req.params.id);
  await doc.deleteOne();
  await removeUnreferenced(doc.toObject());
  res.json({ ok: true, id: req.params.id });
}

// Body: { ids: [...] } in the new order -> order = position
export async function reorder(req, res) {
  const Model = modelFor(req);
  const { ids } = req.body;
  const found = await Model.countDocuments({ _id: mongoose.trusted({ $in: ids }) });
  if (found !== ids.length) throw new HttpError(400, 'Some ids do not exist in this resource');
  await Model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  const docs = await Model.find().sort(SORT);
  res.json(docs.map((d) => d.toJSON()));
}

// ------------------------------------------------------------------- profile
export async function getProfile(_req, res) {
  const profile = await Profile.findOne();
  if (!profile) throw new HttpError(404, 'Profile has not been created yet. Run `npm run seed`.');
  res.json(profile.toJSON());
}

export async function updateProfile(req, res) {
  let profile = await Profile.findOne();
  if (!profile) {
    profile = await Profile.create(req.body);
    return res.status(201).json(profile.toJSON());
  }
  const before = profile.toObject();
  profile.set(req.body);
  await profile.save();
  await removeUnreferenced(before, profile.toObject()); // old photo / old resume removed
  res.json(profile.toJSON());
}

// ------------------------------------------------------------------- inbox
export async function listMessages(req, res) {
  const filter = req.query.unread === 'true' ? { read: false } : {};
  const messages = await Message.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json(messages.map((m) => m.toJSON()));
}

export async function updateMessage(req, res) {
  const message = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read }, { new: true, runValidators: true });
  if (!message) throw new HttpError(404, 'Message not found');
  res.json(message.toJSON());
}

export async function deleteMessage(req, res) {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw new HttpError(404, 'Message not found');
  res.json({ ok: true, id: req.params.id });
}

// ------------------------------------------------------------------- uploads
// Returns an image object ready to put in any { image } field.
// Nothing references it until the admin saves the item that uses it.
export async function uploadImage(req, res) {
  const processed = await processImage(req.file.buffer);
  const saved = await saveImage(processed);
  const alt = String(req.body?.alt ?? '').trim().slice(0, 200);
  res.status(201).json({ ...saved, alt, hasAlpha: processed.hasAlpha });
}

export async function uploadFile(req, res) {
  assertPdf(req.file.buffer);
  const saved = await saveFile(req.file.buffer, { ext: 'pdf', mime: 'application/pdf' });
  res.status(201).json({ ...saved, size: req.file.size, name: req.file.originalname?.slice(0, 200) });
}

// ------------------------------------------------------------------- dashboard
export async function stats(_req, res) {
  const names = Object.keys(RESOURCES);
  const [counts, hidden, messages, unread, profile] = await Promise.all([
    Promise.all(names.map((n) => RESOURCES[n].countDocuments())),
    Promise.all(names.map((n) => RESOURCES[n].countDocuments({ visible: false }))),
    Message.countDocuments(),
    Message.countDocuments({ read: false }),
    Profile.findOne().select('updatedAt heroPhoto resumePdf'),
  ]);
  res.json({
    resources: Object.fromEntries(names.map((n, i) => [n, { total: counts[i], hidden: hidden[i] }])),
    messages: { total: messages, unread },
    profile: profile
      ? { updatedAt: profile.updatedAt, hasHeroPhoto: Boolean(profile.heroPhoto?.url), hasResume: Boolean(profile.resumePdf) }
      : null,
  });
}
