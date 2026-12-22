// Converts the API's /api/all payload into exactly the shape the components
// already use (the same shape as the local data files), so the UI renders
// identically whichever source the data came from.
import { assetUrl } from '../services/api';
import { person as localPerson } from './person';
import { projects as localProjects } from './projects';
import { SECTION_IDS, profiles as localProfiles } from './site';
import { story } from './story';

const isRemoteProd = import.meta.env.PROD && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
const resolveAsset = (url, fallback = '') => {
  if (!url) return fallback;
  if (isRemoteProd && url.startsWith('/uploads/') && fallback) return fallback;
  return assetUrl(url);
};

const range = (a, b) => (a && b ? `${a} – ${b}` : a || b || '');
const list = (v) => (Array.isArray(v) ? v : []);

function toPerson(p) {
  return {
    heroPhoto: resolveAsset(p.heroPhoto?.url, localPerson.heroPhoto),
    heroPhotoAlt: p.heroPhoto?.alt || '',
    heroPhotoProcessed: p.heroPhotoProcessed ?? true,
    firstName: p.firstName || '',
    nameHighlight: p.nameHighlight ?? 0,
    displayName: p.name || p.firstName || '',
    fullName: p.fullName || p.name || '',
    initial: p.initial || (p.firstName || '?').charAt(0),
    role: p.role || '',
    roleLine: list(p.roleLine),
    field: p.badgeText || '',
    since: p.startYear || '',
    degree: p.degree || '',
    summary: p.summary || '',
    portrait: resolveAsset(p.aboutPhoto?.url, localPerson.portrait),
    resumeUrl: resolveAsset(p.resumePdf, localPerson.resumeUrl),
    location: p.location || '',
    email: p.email || '',
    phone: p.phone || '',
    linkedin: p.socials?.linkedin || '',
    github: p.socials?.github || '',
    socials: p.socials || {},
    heroHighlights: list(p.heroHighlights),
    quote: p.quote || '',
    facts: list(p.facts),
    interests: list(p.interests),
  };
}

function toProfiles(tiles) {
  if (!tiles?.length) return localProfiles;
  return tiles.map((t) => {
    const order = list(t.sectionOrder).filter((id) => SECTION_IDS.includes(id));
    return {
      id: t.key,
      ...(t.label && { name: t.label }),
      kind: t.kind,
      glyph: t.glyph || '',
      badge: t.badge || '',
      caption: t.caption || '',
      // every section exists once: listed ones first, any missing ones after
      order: [...order, ...SECTION_IDS.filter((id) => !order.includes(id))],
    };
  });
}

export function adaptApiData(all) {
  if (!all?.profile) throw new Error('API returned no profile');
  return {
    person: toPerson(all.profile),
    episodes: list(all.episodes).map((e) => ({
      section: e.sectionId,
      title: e.title,
      description: e.description,
      glyph: e.glyph,
      color: e.color,
    })),
    education: list(all.education).map((e) => ({
      institution: e.institution,
      detail: e.degree,
      dates: range(e.startYear, e.endYear),
      score: e.grade || '',
    })),
    experience: list(all.experience).map((x) => ({
      company: x.company,
      role: x.role,
      dates: range(x.startDate, x.endDate),
      location: x.location || '',
      bullets: list(x.bullets),
    })),
    achievements: list(all.achievements).map((a) => ({
      kicker: a.badge,
      title: a.title,
      issuer: a.issuer,
      description: a.description,
      url: a.link || '',
    })),
    certifications: list(all.certifications).map((c) => ({
      issuer: c.issuer,
      title: c.title,
      url: c.credentialUrl || '',
      skills: list(c.skills),
    })),
    projects: list(all.projects).map((p) => {
      const slug = p.slug || p.id;
      const localMatch = localProjects.find((lp) => lp.id === slug || lp.title === p.title);
      return {
        id: slug,
        collection: localMatch?.collection || 'more',
        parentId: localMatch?.parentId || '',
        badge: localMatch?.badge || '',
        subtitle: localMatch?.subtitle || '',
        title: localMatch?.title || p.title,
        category: localMatch?.category || list(p.category),
        year: localMatch?.year || p.year,
        roles: localMatch?.roles || p.roles || [],
        description: localMatch?.description || p.description,
        expandedDescription: localMatch?.expandedDescription ?? p.expandedDescription ?? '',
        expandedBullets: localMatch?.expandedBullets || p.expandedBullets || [],
        tech: localMatch?.tech || list(p.techStack),
        link: p.liveUrl || localMatch?.link || '',
        repo: p.githubUrl || localMatch?.repo || '',
        theme: p.theme || localMatch?.theme || 'red',
        art: p.art || localMatch?.art || 'grid',
        image: p.image?.url ? { ...p.image, url: assetUrl(p.image.url) } : null,
      };
    }),
    skillGenres: list(all.skills).map((g) => ({
      id: g.key || g.id,
      name: g.name,
      sub: g.subtitle,
      color: g.color,
      skills: list(g.skills).map((s) => ({ name: s.name, abbr: s.iconKey, primary: Boolean(s.primary) })),
    })),
    seasons: list(all.journey).map((s) => ({
      id: s.id, // unique even if two seasons share a number
      title: s.title,
      years: range(s.startYear, s.endYear),
      description: s.description,
      episodes: list(s.episodes).map((e) => ({
        title: e.title,
        tag: [e.year, e.org].filter(Boolean).join(' · '),
        summary: e.summary,
        chips: list(e.chips),
        color: e.accentColour,
      })),
    })),
    profiles: toProfiles(all.profile.profileTiles),
    story, // personal chapters: always from src/data/story.js (not in the admin)
    // Ranked by the order set in the admin (drag to reorder)
    topPicks: list(all.topPicks).map((p, i) => ({ label: p.label, title: p.title, stat: p.stat, color: p.color, rank: i + 1 })),
  };
}
