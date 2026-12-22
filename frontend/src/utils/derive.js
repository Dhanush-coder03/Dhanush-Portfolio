// Everything computed from the portfolio data lives here, so components stay
// presentational and every number on the page comes from real entries.
// createDerived(data) works on either source: API data or the local files.
import { navLinks, SECTION_IDS } from '../data/site';

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const pad2 = (n) => String(n).padStart(2, '0');

const PICK_COLORS = ['amber', 'red', 'blue', 'purple', 'green'];

const PRIORITY_PROJECT_IDS = ['data-marketplace', 'multi-vendor-platform', 'knxt-logistics', 'rafi-finance', 'candy-crafts'];

// Top Picks (max 10) built from real entries, prioritising the 5 featured projects.
function computeTopPicks({ skillGenres, projects, achievements, certifications, experience }, skillUsage, certIssuers) {
  const picks = [];
  const byId = new Map(projects.map((p) => [p.id, p]));
  PRIORITY_PROJECT_IDS.forEach((id) => {
    const p = byId.get(id);
    if (p) picks.push({ label: p.badge || 'Selected Project', title: p.title, stat: p.category.join(' · '), projectId: p.id });
  });

  const languages = skillGenres.find((g) => g.id === 'languages')?.skills ?? [];
  const primary = languages.find((s) => s.primary) ?? languages[0];
  if (primary) {
    const usage = skillUsage(primary.name);
    picks.push({
      label: 'Primary language',
      title: primary.name,
      stat: usage.projects.length ? `Used in ${usage.projects.length} original${usage.projects.length > 1 ? 's' : ''}` : 'The everyday language',
    });
  }
  if (experience[0]) picks.push({ label: 'On the job', title: experience[0].role, stat: experience[0].company });
  projects
    .filter((p) => !PRIORITY_PROJECT_IDS.includes(p.id))
    .forEach((p) => picks.push({ label: p.badge || 'The original', title: p.title, stat: p.category.join(' · '), projectId: p.id }));
  achievements.forEach((a) => picks.push({ label: a.kicker, title: a.title, stat: a.issuer }));
  if (certifications.length) {
    picks.push({ label: 'Credentials', title: `${certifications.length} Certifications`, stat: certIssuers().slice(0, 3).join(' · ') });
  }
  return picks.slice(0, 10).map((p, i) => ({ ...p, rank: i + 1, color: PICK_COLORS[i % PICK_COLORS.length] }));
}

export function createDerived(data) {
  const { person, education, experience, achievements, certifications, projects, skillGenres, seasons, episodes } = data;
  const story = data.story ?? {};

  // Where a skill shows up across projects + certifications
  const skillUsage = (skillName) => ({
    projects: projects.filter((p) => p.tech.some((t) => same(t, skillName))).map((p) => p.title),
    certs: certifications.filter((c) => (c.skills ?? []).some((s) => same(s, skillName))).map((c) => c.title),
  });

  // Unique certificate issuers, for the Certified strip header
  const certIssuers = () => [...new Set(certifications.map((c) => c.issuer))];

  const uniqueProjects = Array.from(new Map(projects.map((p) => [p.id, p])).values());
  const projectCounts = {
    total: uniqueProjects.length,
    professional: uniqueProjects.filter((p) => p.collection === 'professional').length,
    freelance: uniqueProjects.filter((p) => p.collection === 'freelance').length,
    more: uniqueProjects.filter((p) => p.collection === 'more').length,
  };

  const topPicks = computeTopPicks(data, skillUsage, certIssuers);

  // Which sections have content to show
  const SECTION_HAS_DATA = {
    resume: education.length + experience.length + projects.length > 0,
    moments: achievements.length + certifications.length > 0,
    skills: skillGenres.some((g) => g.skills.length > 0),
    originals: projects.length > 0,
    about: Boolean(person.quote) || person.facts.length > 0,
    journey: seasons.length > 0,
    toppicks: topPicks.length > 0,
    origin: (story.origin?.beats?.length ?? 0) > 0,
    strengths: (story.strengths?.length ?? 0) > 0,
    beyond: Boolean(story.beyond?.headline),
    goals: (story.goals?.cards?.length ?? 0) > 0,
  };

  const isSectionAvailable = (id) => SECTION_HAS_DATA[id] ?? false;

  // Sections in the order a profile should see them
  const orderedSections = (order = SECTION_IDS) => order.filter(isSectionAvailable);

  return {
    topPicks,
    projectCounts,
    skillUsage,
    certIssuers,
    isSectionAvailable,
    orderedSections,

    availableNav: () => navLinks.filter((l) => l.id === 'home' || isSectionAvailable(l.id)),

    // Episodes sorted to match the profile's order, then numbered
    orderedEpisodes: (order = SECTION_IDS) =>
      orderedSections(order)
        .map((id) => episodes.find((e) => e.section === id))
        .filter(Boolean)
        .map((episode, i) => ({ ...episode, number: pad2(i + 1) })),

    // Hero metadata chips row
    heroChips: () =>
      [
        person.since && `${person.since} – Present`,
        person.degree,
        projectCounts.total > 0 && `${projectCounts.total} Original${projectCounts.total > 1 ? 's' : ''}`,
        certifications.length > 0 && `${certifications.length} Certification${certifications.length > 1 ? 's' : ''}`,
      ].filter(Boolean),

    // Hero name split into plain + highlighted part
    splitHeroName: () => {
      const n = Math.min(person.nameHighlight || 0, person.firstName.length);
      return n > 0 ? [person.firstName.slice(0, -n), person.firstName.slice(-n)] : [person.firstName, ''];
    },

    // Small stat boxes next to the resume (only real values)
    resumeStats: () =>
      [
        education[0]?.score && {
          value: education[0].score.replace(/^[A-Za-z ]+/, '').trim(),
          label: education[0].score.match(/^[A-Za-z]+/)?.[0] ?? 'Score',
        },
        projectCounts.total > 0 && { value: projectCounts.total, label: 'Originals' },
        certifications.length > 0 && { value: certifications.length, label: 'Certs' },
        achievements.length > 0 && { value: achievements.length, label: 'Moments' },
      ]
        .filter(Boolean)
        .slice(0, 3),

    // One "Label: a, b, c" line per genre for the resume's skills block
    resumeSkillLines: () =>
      skillGenres.filter((g) => g.skills.length).map((g) => ({ label: g.name, value: g.skills.map((s) => s.name).join(', ') })),
  };
}
