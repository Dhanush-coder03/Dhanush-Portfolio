import { useState } from 'react';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

// Text for "where does this skill show up?"
const usageText = (skill, skillUsage) => {
  const { projects, certs } = skillUsage(skill.name);
  const parts = [];
  if (projects.length) parts.push(`Projects: ${projects.join(', ')}`);
  if (certs.length) parts.push(`Certifications: ${certs.join(', ')}`);
  return parts.length ? parts.join('  ·  ') : 'Not linked to a project or certification yet.';
};

// 7. "My Skill Universe": genre list on the left, skill tiles on the right.
export default function SkillUniverse() {
  const { skillGenres, derived } = usePortfolioData();
  const GENRES = skillGenres.filter((g) => g.skills.length > 0);
  const [activeId, setActiveId] = useState(GENRES[0]?.id);
  const [focusSkill, setFocusSkill] = useState(null);
  const genre = GENRES.find((g) => g.id === activeId) ?? GENRES[0];

  const selectGenre = (id) => {
    setActiveId(id);
    setFocusSkill(null);
  };

  return (
    <section id="skills" className="sec" aria-labelledby="skills-title">
      <SectionHeading
        id="skills-title"
        eyebrow="Genres"
        title="My Skill Universe"
        hint="Hover or tap a skill to see where it shows up across projects and certifications."
      />

      <Reveal className="su">
        <div className="su__genres" role="tablist" aria-label="Skill genres" aria-orientation="vertical">
          {GENRES.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              id={`genre-${g.id}`}
              aria-selected={g.id === genre.id}
              aria-controls="su-panel"
              className={`su__genre tone--${g.color} ${g.id === genre.id ? 'is-active' : ''}`}
              onClick={() => selectGenre(g.id)}
            >
              <span className="su__gname">{g.name}</span>
              <span className="su__gsub">
                {g.skills.length} skill{g.skills.length > 1 ? 's' : ''} · {g.sub}
              </span>
            </button>
          ))}
        </div>

        <div className={`su__panel tone--${genre.color}`} id="su-panel" role="tabpanel" aria-labelledby={`genre-${genre.id}`}>
          <p className="su__ptitle">
            <strong>{genre.name}</strong> · {genre.sub}
          </p>
          <ul className="su__grid" key={genre.id}>
            {genre.skills.map((skill, i) => (
              <li key={skill.name} style={{ '--i': i }}>
                <button
                  type="button"
                  className={`skill ${focusSkill === skill.name ? 'is-focus' : ''}`}
                  onMouseEnter={() => setFocusSkill(skill.name)}
                  onFocus={() => setFocusSkill(skill.name)}
                  onClick={() => setFocusSkill(skill.name)}
                  aria-describedby="su-usage"
                >
                  <span className="skill__badge" aria-hidden="true">
                    {skill.abbr}
                  </span>
                  <span className="skill__name">{skill.name}</span>
                  {skill.primary && <span className="skill__flag">Primary</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="su__usage" id="su-usage" aria-live="polite">
            {focusSkill ? (
              <>
                <strong>{focusSkill}</strong>: {usageText(genre.skills.find((s) => s.name === focusSkill) ?? { name: focusSkill }, derived.skillUsage)}
              </>
            ) : (
              'Pick a skill to see where it shows up.'
            )}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
