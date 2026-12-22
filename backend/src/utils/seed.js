// npm run seed           -> imports the frontend's src/data/* into MongoDB.
//                           Idempotent: existing records (matched by a natural
//                           key) are left untouched, so admin edits survive.
// npm run seed -- --reset -> wipes the content collections first, then seeds.
//                           (Never touches the admin user or the inbox.)
//
// Frontend data folder: FRONTEND_DATA_DIR env var, else ../frontend/src,
// else ../src (the project root, before the frontend is moved).
import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { register } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { slugify } from './slugify.js';
import {
  Achievement,
  Certification,
  Education,
  Episode,
  Experience,
  JourneySeason,
  Profile,
  Project,
  SkillGroup,
  TopPick,
} from '../models/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const UPLOADS_DIR = path.join(BACKEND_ROOT, 'uploads');
const RESET = process.argv.includes('--reset');

function findFrontendSrc() {
  const candidates = [
    process.env.FRONTEND_DATA_DIR,
    path.resolve(BACKEND_ROOT, '../frontend/src'),
    path.resolve(BACKEND_ROOT, '../src'),
  ].filter(Boolean);
  const hit = candidates.find((dir) => existsSync(path.join(dir, 'data', 'person.js')));
  if (!hit) throw new Error(`Frontend data not found. Looked in:\n  ${candidates.join('\n  ')}`);
  return hit;
}

// "2022 – Present" -> ["2022", "Present"]
const splitRange = (s = '') => {
  const [a = '', b = ''] = String(s).split(/\s+[–-]\s+/);
  return [a.trim(), b.trim()];
};
const yearNum = (s) => (/^\d{4}$/.test(String(s).trim()) ? Number(s) : undefined);

// ---------------------------------------------------------------------------
// Local data -> model documents
// ---------------------------------------------------------------------------
function mapAll({ person, resume, projects, skillGenres, seasons, site, topPicks }, heroPhoto) {
  const profile = {
    name: person.displayName,
    fullName: person.fullName,
    firstName: person.firstName,
    initial: person.initial,
    nameHighlight: person.nameHighlight ?? 0,
    role: person.role,
    roleLine: person.roleLine ?? [],
    summary: person.summary,
    startYear: person.since,
    degree: person.degree,
    badgeText: person.field,
    heroPhoto: heroPhoto ?? {},
    heroPhotoProcessed: person.heroPhotoProcessed ?? true,
    aboutPhoto: person.portrait ? { url: person.portrait, alt: `Portrait of ${person.displayName}` } : {},
    resumePdf: person.resumeUrl ?? '',
    email: person.email,
    phone: person.phone ?? '',
    location: person.location,
    socials: { linkedin: person.linkedin ?? '', github: person.github ?? '' },
    heroHighlights: person.heroHighlights ?? [],
    quote: person.quote,
    facts: person.facts ?? [],
    interests: person.interests ?? [],
    profileTiles: site.profiles.map((p) => ({
      key: p.id,
      label: p.name ?? '',
      caption: p.caption ?? '',
      kind: p.kind,
      glyph: p.glyph ?? '',
      badge: p.badge ?? '',
      sectionOrder: p.order ?? [],
    })),
  };

  const withOrder = (list) => list.map((doc, i) => ({ ...doc, order: i }));

  return {
    profile,
    collections: [
      {
        Model: Episode,
        key: ['sectionId'],
        docs: withOrder(
          site.episodes.map((e, i) => ({
            number: i + 1,
            title: e.title,
            description: e.description,
            glyph: e.glyph,
            color: e.color,
            sectionId: e.section,
          })),
        ),
      },
      {
        Model: Education,
        key: ['institution'],
        docs: withOrder(
          resume.education.map((e) => {
            const [startYear, endYear] = splitRange(e.dates);
            return { institution: e.institution, degree: e.detail, startYear, endYear, grade: e.score ?? '' };
          }),
        ),
      },
      {
        Model: Experience,
        key: ['company', 'role'],
        docs: withOrder(
          resume.experience.map((e) => {
            const [startDate, endDate] = splitRange(e.dates);
            return { company: e.company, role: e.role, startDate, endDate, location: e.location ?? '', bullets: e.bullets ?? [] };
          }),
        ),
      },
      {
        Model: Project,
        key: ['slug'],
        docs: withOrder(
          projects.map((p) => ({
            title: p.title,
            slug: p.id || slugify(p.title),
            category: p.category ?? [],
            year: p.year,
            roles: p.roles ?? [],
            description: p.description,
            expandedDescription: p.expandedDescription ?? '',
            expandedBullets: p.expandedBullets ?? [],
            techStack: p.tech ?? [],
            liveUrl: p.link ?? '',
            githubUrl: p.repo ?? '',
            theme: p.theme,
            art: p.art,
          })),
        ),
      },
      {
        Model: Achievement,
        key: ['title', 'issuer'],
        docs: withOrder(
          resume.achievements.map((a) => ({
            title: a.title,
            issuer: a.issuer,
            description: a.description,
            link: a.url ?? '',
            badge: a.kicker,
          })),
        ),
      },
      {
        Model: Certification,
        key: ['title', 'issuer'],
        docs: withOrder(
          resume.certifications.map((c) => ({
            title: c.title,
            issuer: c.issuer,
            credentialUrl: c.url ?? '',
            skills: c.skills ?? [],
          })),
        ),
      },
      {
        Model: SkillGroup,
        key: ['key'],
        docs: withOrder(
          skillGenres.map((g) => ({
            key: g.id,
            name: g.name,
            subtitle: g.sub,
            color: g.color,
            skills: g.skills.map((s) => ({ name: s.name, iconKey: s.abbr, primary: Boolean(s.primary) })),
          })),
        ),
      },
      {
        Model: JourneySeason,
        key: ['seasonNumber'],
        docs: withOrder(
          seasons.map((s, i) => {
            const [startYear, endYear] = splitRange(s.years);
            return {
              seasonNumber: i + 1,
              title: s.title,
              startYear,
              endYear,
              description: s.description,
              episodes: s.episodes.map((e, j) => {
                // tag is "2023" or "2023 · Org" (either part optional)
                const parts = String(e.tag ?? '').split(/\s*·\s*/).filter(Boolean);
                const year = parts.find((p) => /\d{4}/.test(p)) ?? '';
                const org = parts.filter((p) => p !== year).join(' · ');
                return { number: j + 1, title: e.title, org, year, summary: e.summary, chips: e.chips ?? [], accentColour: e.color };
              }),
            };
          }),
        ),
      },
      {
        Model: TopPick,
        key: ['rank'],
        docs: withOrder(topPicks.map((p) => ({ rank: p.rank, title: p.title, label: p.label, stat: p.stat, color: p.color }))),
      },
    ],
  };
}

// Copy the hero photo (if the user has added one to src/assets) into uploads/
const HERO_PHOTO_FILES = ['dhanush-hero.webp', 'my-portrait-dark-transparent.png'];
async function importHeroPhoto(frontendSrc, person) {
  const file = HERO_PHOTO_FILES.map((f) => path.join(frontendSrc, 'assets', f)).find((f) => existsSync(f));
  if (!file) return null;
  await mkdir(UPLOADS_DIR, { recursive: true });
  const name = `${randomBytes(12).toString('hex')}${path.extname(file)}`;
  await copyFile(file, path.join(UPLOADS_DIR, name));
  return { url: `/uploads/${name}`, publicId: `local:${name}`, alt: person.heroPhotoAlt || `Portrait of ${person.displayName}` };
}

// Insert-only upsert keyed on natural fields: existing docs are never modified
async function upsertMissing({ Model, key, docs }) {
  for (const doc of docs) await new Model(doc).validate(); // fail fast with readable errors
  if (!docs.length) return { inserted: 0, existing: 0 };
  const ops = docs.map((doc) => ({
    updateOne: {
      filter: Object.fromEntries(key.map((k) => [k, doc[k]])),
      update: { $setOnInsert: doc },
      upsert: true,
    },
  }));
  const res = await Model.bulkWrite(ops, { ordered: true });
  return { inserted: res.upsertedCount, existing: docs.length - res.upsertedCount };
}

async function main() {
  const frontendSrc = findFrontendSrc();
  console.log(`[seed] reading data from ${frontendSrc}`);

  register('./frontendDataLoader.js', import.meta.url, { data: { root: frontendSrc } });
  const load = (rel) => import(pathToFileURL(path.join(frontendSrc, rel)).href);
  const [{ person }, resume, { projects }, { skillGenres }, { seasons }, site, { createDerived }] = await Promise.all([
    load('data/person.js'),
    load('data/resume.js'),
    load('data/projects.js'),
    load('data/skills.js'),
    load('data/journey.js'),
    load('data/site.js'),
    load('utils/derive.js'),
  ]);

  // Top Picks: the same list the site computes from the local data
  const { topPicks } = createDerived({ person, ...resume, projects, skillGenres, seasons, episodes: site.episodes, topPicks: null });

  await connectDB(env.MONGODB_URI);

  const collections = [Episode, Education, Experience, Project, Achievement, Certification, SkillGroup, JourneySeason, TopPick];
  if (RESET) {
    await Promise.all([Profile, ...collections].map((M) => M.deleteMany({})));
    console.log('[seed] --reset: cleared profile + content collections (admin user and messages kept)');
  }

  // Profile (singleton): created once, never overwritten
  const existingProfile = await Profile.findOne();
  const heroPhoto = existingProfile ? null : await importHeroPhoto(frontendSrc, person);
  const { profile, collections: plan } = mapAll({ person, resume, projects, skillGenres, seasons, site, topPicks }, heroPhoto);

  if (existingProfile) {
    console.log('[seed] profile        exists, kept as is');
  } else {
    await Profile.create(profile);
    console.log(`[seed] profile        created${heroPhoto ? ' (hero photo imported)' : ' (no hero photo yet)'}`);
  }

  for (const entry of plan) {
    const { inserted, existing } = await upsertMissing(entry);
    console.log(`[seed] ${entry.Model.collection.name.padEnd(14)} +${inserted} new, ${existing} already present`);
  }
}

main()
  .then(() => console.log('[seed] done'))
  .catch((err) => {
    console.error('[seed] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
