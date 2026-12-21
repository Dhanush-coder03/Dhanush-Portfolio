// Single document: everything about the person + the profile-picker tiles.
import mongoose from 'mongoose';
import { contentPlugin, imageSchema, str, url } from './shared.js';

const { Schema } = mongoose;

const factSchema = new Schema({ label: str(60), value: str(120), sub: str(120) }, { _id: false });
const highlightSchema = new Schema({ label: str(60), value: str(120) }, { _id: false });

// "Who's watching?" tiles (Main, Recruiter, Developer, Creative)
const tileSchema = new Schema(
  {
    key: str(40, { required: true }), // me | recruiter | developer | creative
    label: str(40), // empty for "me" = uses the person's first name
    caption: str(120),
    kind: { type: String, enum: ['portrait', 'letter', 'code', 'sparkle'], default: 'letter' },
    glyph: str(10),
    badge: str(20),
    color: str(40), // optional CSS colour override
    image: { type: imageSchema, default: () => ({}) },
    sectionOrder: [{ type: String, trim: true, maxlength: 40 }],
  },
  { _id: false },
);

const socialSchema = new Schema(
  {
    linkedin: url(300),
    github: url(300),
    instagram: url(300),
    whatsapp: str(40),
    leetcode: url(300),
    twitter: url(300),
    website: url(300),
  },
  { _id: false },
);

const profileSchema = new Schema({
  name: str(120, { required: true }), // display name, e.g. "Your Name"
  fullName: str(200),
  firstName: str(60, { required: true }), // huge hero name
  initial: str(3),
  nameHighlight: { type: Number, default: 0, min: 0, max: 20 },
  tagline: str(300),
  role: str(120),
  roleLine: [{ type: String, trim: true, maxlength: 60 }],
  summary: str(1000),
  startYear: { type: Number, min: 1950, max: 2100 },
  degree: str(120),
  badgeText: str(20), // small hero badge, e.g. "CSE"
  heroPhoto: { type: imageSchema, default: () => ({}) },
  heroPhotoProcessed: { type: Boolean, default: true },
  aboutPhoto: { type: imageSchema, default: () => ({}) },
  resumePdf: url(500), // URL of the uploaded PDF
  email: str(200, { lowercase: true }),
  phone: str(40),
  location: str(120),
  socials: { type: socialSchema, default: () => ({}) },
  heroHighlights: [highlightSchema],
  quote: str(1000),
  facts: [factSchema],
  interests: [{ type: String, trim: true, maxlength: 60 }],
  profileTiles: [tileSchema],
});

profileSchema.plugin(contentPlugin);

export const Profile = mongoose.model('Profile', profileSchema);
