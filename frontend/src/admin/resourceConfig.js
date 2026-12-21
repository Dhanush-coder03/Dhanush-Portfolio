// Editor definition for every list resource: which fields the form shows,
// how a row is summarised in the list, and fields filled in automatically.
// Field types: text | textarea | number | url | list | lines | select | toggle | sublist
import { SECTION_IDS } from '../data/site';

export const TONES = ['red', 'amber', 'blue', 'green', 'purple', 'cyan', 'pink'];
const tone = (label = 'Colour', def = 'red') => ({ key: 'color', label, type: 'select', options: TONES, default: def, swatch: true });

const slug = (s = '') =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const range = (a, b) => (a && b ? `${a} – ${b}` : a || b || '');

const SECTION_LABELS = {
  resume: 'The Full Story (resume)',
  moments: 'Top Moments',
  skills: 'Skill Universe',
  originals: 'Originals (projects)',
  about: 'About Me',
  journey: 'My Journey',
  toppicks: 'Top Picks',
};

export const RESOURCE_CONFIG = {
  projects: {
    intro: 'Your “Originals”: the big project panels. Also listed in the resume.',
    title: (x) => x.title,
    subtitle: (x) => [x.year, (x.techStack ?? []).join(', ')].filter(Boolean).join(' · '),
    tone: (x) => x.theme,
    auto: (form, isNew) => (isNew || !form.slug ? { slug: slug(form.title) } : {}),
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, maxLength: 120 },
      { key: 'year', label: 'Year', type: 'text', maxLength: 20, placeholder: '2026 or 2025–2026' },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 1000, full: true, hint: 'What it does, for whom, and the most interesting technical piece.' },
      { key: 'category', label: 'Categories', type: 'list', full: true, hint: 'Small labels above the title, e.g. Web App · FinTech · MERN' },
      { key: 'techStack', label: 'Tech stack', type: 'list', full: true, hint: 'Use the same names as your skills so they link up in Skill Universe.' },
      { key: 'liveUrl', label: 'Live URL', type: 'url', hint: '“View Project” button (hidden when empty)' },
      { key: 'githubUrl', label: 'GitHub URL', type: 'url', hint: '“GitHub” button (hidden when empty)' },
      { key: 'theme', label: 'Colour theme', type: 'select', options: TONES, default: 'red', swatch: true },
      { key: 'art', label: 'Background line-art', type: 'select', options: ['shield', 'card', 'nodes', 'grid'], default: 'grid' },
    ],
  },

  experience: {
    intro: 'Work experience in “The Full Story” resume.',
    title: (x) => `${x.role} · ${x.company}`,
    subtitle: (x) => range(x.startDate, x.endDate),
    fields: [
      { key: 'company', label: 'Company', type: 'text', required: true, maxLength: 200 },
      { key: 'role', label: 'Role', type: 'text', required: true, maxLength: 120 },
      { key: 'startDate', label: 'Start', type: 'text', maxLength: 40, placeholder: 'Jun 2025' },
      { key: 'endDate', label: 'End', type: 'text', maxLength: 40, placeholder: 'Aug 2025 or Present' },
      { key: 'location', label: 'Location', type: 'text', maxLength: 120 },
      { key: 'bullets', label: 'Highlights', type: 'lines', full: true, maxItemLength: 400, hint: 'One bullet per line: what you built or improved, and the result.' },
    ],
  },

  education: {
    intro: 'Education in “The Full Story” resume. The first entry’s grade also shows as a stat.',
    title: (x) => x.institution,
    subtitle: (x) => [x.degree, range(x.startYear, x.endYear)].filter(Boolean).join(' · '),
    fields: [
      { key: 'institution', label: 'Institution', type: 'text', required: true, maxLength: 200, full: true },
      { key: 'degree', label: 'Degree / programme', type: 'text', maxLength: 200, full: true },
      { key: 'startYear', label: 'Start', type: 'text', maxLength: 20, placeholder: '2022' },
      { key: 'endYear', label: 'End', type: 'text', maxLength: 20, placeholder: '2026 or Present' },
      { key: 'grade', label: 'Grade', type: 'text', maxLength: 60, placeholder: 'CGPA 8.50', hint: 'Optional. Leave empty to hide.' },
    ],
  },

  achievements: {
    intro: 'Gold laurel cards in “Top Moments” (and the resume).',
    title: (x) => x.title,
    subtitle: (x) => [x.badge, x.issuer].filter(Boolean).join(' · '),
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, maxLength: 120, hint: 'e.g. Winner, Smart India Hackathon' },
      { key: 'badge', label: 'Kicker', type: 'text', maxLength: 60, hint: 'Small gold label between the laurels, e.g. Hackathon' },
      { key: 'issuer', label: 'Issuer / event', type: 'text', maxLength: 120 },
      { key: 'link', label: 'Certificate link', type: 'url', hint: '“View certificate” link (hidden when empty)' },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 500, full: true },
    ],
  },

  certifications: {
    intro: 'The “Certified” strip under Top Moments.',
    title: (x) => x.title,
    subtitle: (x) => x.issuer,
    fields: [
      { key: 'title', label: 'Certificate title', type: 'text', required: true, maxLength: 200, full: true },
      { key: 'issuer', label: 'Issuer', type: 'text', maxLength: 120 },
      { key: 'credentialUrl', label: 'Credential URL', type: 'url' },
      { key: 'skills', label: 'Linked skills', type: 'list', full: true, hint: 'Skill names this certificate proves (links it to Skill Universe tiles).' },
    ],
  },

  skills: {
    intro: 'Genres in “My Skill Universe”, each with its skill tiles.',
    title: (x) => x.name,
    subtitle: (x) => `${(x.skills ?? []).length} skills${x.subtitle ? ` · ${x.subtitle}` : ''}`,
    tone: (x) => x.color,
    auto: (form, isNew) => (isNew || !form.key ? { key: slug(form.name) } : {}),
    fields: [
      { key: 'name', label: 'Genre name', type: 'text', required: true, maxLength: 60, placeholder: 'Languages' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', maxLength: 120, placeholder: 'The everyday toolkit' },
      tone('Colour', 'red'),
      {
        key: 'skills',
        label: 'Skills',
        type: 'sublist',
        full: true,
        itemLabel: 'skill',
        summary: (s) => s.name,
        fields: [
          { key: 'name', label: 'Skill', type: 'text', required: true, maxLength: 60 },
          { key: 'iconKey', label: 'Badge', type: 'text', maxLength: 6, hint: '2–3 letters, e.g. JS' },
          { key: 'primary', label: 'Mark as PRIMARY', type: 'toggle' },
        ],
      },
    ],
  },

  journey: {
    intro: 'Seasons in “My Journey”, each with its episode cards.',
    title: (x) => x.title,
    subtitle: (x) => [range(x.startYear, x.endYear), `${(x.episodes ?? []).length} episodes`].filter(Boolean).join(' · '),
    auto: (form, isNew, items) => (isNew ? { seasonNumber: Math.max(0, ...items.map((i) => i.seasonNumber || 0)) + 1 } : {}),
    fields: [
      { key: 'title', label: 'Season title', type: 'text', required: true, maxLength: 120, full: true, placeholder: 'Enter: College' },
      { key: 'startYear', label: 'Start', type: 'text', maxLength: 20, placeholder: '2022' },
      { key: 'endYear', label: 'End', type: 'text', maxLength: 20, placeholder: '2023 or Present' },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 500, full: true },
      {
        key: 'episodes',
        label: 'Episodes',
        type: 'sublist',
        full: true,
        itemLabel: 'episode',
        summary: (e) => e.title,
        fields: [
          { key: 'title', label: 'Title', type: 'text', required: true, maxLength: 120 },
          { key: 'year', label: 'Year', type: 'text', maxLength: 40, placeholder: '2023' },
          { key: 'org', label: 'Organisation', type: 'text', maxLength: 120 },
          { key: 'accentColour', label: 'Colour', type: 'select', options: TONES, default: 'red', swatch: true },
          { key: 'summary', label: 'Summary', type: 'textarea', maxLength: 500, full: true },
          { key: 'chips', label: 'Chips', type: 'list', full: true },
        ],
      },
    ],
  },

  'top-picks': {
    intro: 'The Top 10 rail. Rank follows the order below (drag to re-rank). Up to 10 are shown best.',
    title: (x) => x.title,
    subtitle: (x) => [x.label, x.stat].filter(Boolean).join(' · '),
    tone: (x) => x.color,
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, maxLength: 120 },
      { key: 'label', label: 'Label', type: 'text', maxLength: 60, placeholder: 'The original' },
      { key: 'stat', label: 'Stat line', type: 'text', maxLength: 160, full: true, placeholder: 'Used in 3 originals' },
      tone('Colour', 'amber'),
    ],
  },

  episodes: {
    intro: '“Continue Exploring” cards: one per section. They’re numbered in each profile’s section order.',
    title: (x) => x.title,
    subtitle: (x) => SECTION_LABELS[x.sectionId] ?? x.sectionId,
    tone: (x) => x.color,
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, maxLength: 80 },
      {
        key: 'sectionId',
        label: 'Opens section',
        type: 'select',
        required: true,
        options: SECTION_IDS,
        optionLabel: (id) => SECTION_LABELS[id] ?? id,
        default: SECTION_IDS[0],
      },
      { key: 'description', label: 'Description', type: 'text', maxLength: 200, full: true },
      { key: 'glyph', label: 'Glyph', type: 'text', maxLength: 6, hint: 'Big symbol on the card, e.g. CV, ★, </>' },
      tone('Colour', 'purple'),
    ],
  },
};
