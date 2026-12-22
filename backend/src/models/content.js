// All list-type content models (each document = one card/row on the site).
import mongoose from 'mongoose';
import { contentPlugin, imageSchema, str, TONES, url } from './shared.js';

const { Schema } = mongoose;
const tone = (fallback = 'red') => ({ type: String, enum: TONES, default: fallback });
const gradient = { from: str(40), to: str(40) };

const make = (name, definition) => {
  const schema = new Schema(definition);
  schema.plugin(contentPlugin);
  return mongoose.model(name, schema);
};

// Continue Exploring rail
export const Episode = make('Episode', {
  number: { type: Number, min: 0 },
  title: str(80, { required: true }),
  description: str(200),
  glyph: str(6),
  color: tone('purple'),
  gradient,
  sectionId: str(40, { required: true }), // resume | moments | skills | originals | about | journey | toppicks
});

export const Education = make('Education', {
  institution: str(200, { required: true }),
  degree: str(200),
  startYear: str(20),
  endYear: str(20), // a year or "Present"
  grade: str(60), // e.g. "CGPA 8.50"
  description: str(1000),
});

export const Experience = make('Experience', {
  company: str(200, { required: true }),
  role: str(120, { required: true }),
  startDate: str(40),
  endDate: str(40), // a date or "Present"
  location: str(120),
  bullets: [{ type: String, trim: true, maxlength: 400 }],
});

// Originals (+ Trending)
export const Project = make('Project', {
  title: str(120, { required: true }),
  slug: str(140, { index: true }),
  category: [{ type: String, trim: true, maxlength: 40 }],
  year: str(20), // "2026" or a range like "2025–2026"
  roles: [{ type: String, trim: true, maxlength: 160 }],
  description: str(1000),
  expandedDescription: str(1500),
  expandedBullets: [{ type: String, trim: true, maxlength: 500 }],
  techStack: [{ type: String, trim: true, maxlength: 40 }],
  liveUrl: url(500),
  githubUrl: url(500),
  image: { type: imageSchema, default: () => ({}) },
  theme: tone('red'),
  art: { type: String, enum: ['shield', 'card', 'nodes', 'grid'], default: 'grid' },
  featured: { type: Boolean, default: true },
});

// Top Moments
export const Achievement = make('Achievement', {
  title: str(120, { required: true }),
  issuer: str(120),
  year: str(20),
  description: str(500),
  link: url(500),
  badge: str(60), // small gold kicker, e.g. "Hackathon"
});

export const Certification = make('Certification', {
  title: str(200, { required: true }),
  issuer: str(120),
  year: str(20),
  credentialUrl: url(500),
  image: { type: imageSchema, default: () => ({}) },
  skills: [{ type: String, trim: true, maxlength: 40 }], // links to skill tiles
});

// Skill Universe genres
const skillSchema = new Schema(
  {
    name: str(60, { required: true }),
    iconKey: str(6), // short badge text, e.g. "JS"
    image: { type: imageSchema, default: () => ({}) },
    level: { type: Number, min: 0, max: 100 },
    primary: { type: Boolean, default: false },
  },
  { _id: false },
);

export const SkillGroup = make('SkillGroup', {
  key: str(40, { index: true }),
  name: str(60, { required: true }),
  subtitle: str(120),
  color: tone('red'),
  skills: [skillSchema],
});

// My Journey
const journeyEpisodeSchema = new Schema(
  {
    number: { type: Number, min: 0 },
    title: str(120, { required: true }),
    org: str(120),
    year: str(40),
    summary: str(500),
    chips: [{ type: String, trim: true, maxlength: 40 }],
    accentColour: tone('red'),
  },
  { _id: false },
);

export const JourneySeason = make('JourneySeason', {
  seasonNumber: { type: Number, min: 0, required: true },
  title: str(120, { required: true }),
  startYear: str(20),
  endYear: str(20),
  description: str(500),
  episodes: [journeyEpisodeSchema],
});

// Top 10
export const TopPick = make('TopPick', {
  rank: { type: Number, min: 1, max: 10 },
  title: str(120, { required: true }),
  label: str(60),
  stat: str(160),
  color: tone('amber'),
  image: { type: imageSchema, default: () => ({}) },
});
