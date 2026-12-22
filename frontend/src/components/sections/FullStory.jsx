import { FaDownload, FaPlay } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

function Block({ title, children }) {
  return (
    <div className="rs-block">
      <h3 className="rs-label">{title}</h3>
      {children}
    </div>
  );
}

function ProjectEntries({ items }) {
  return items.map((p) => (
    <div className="rs-entry" key={p.id}>
      <p className="rs-row">
        <strong>{p.title}</strong>
        <span className="rs-date">{p.year}</span>
      </p>
      <p className="rs-sub">{p.tech.join(', ')}</p>
      {p.roles?.map((r) => (
        <p className="rs-sub" key={r}>
          {r}
        </p>
      ))}
      <ul className="rs-bullets">
        <li>{p.description}</li>
      </ul>
    </div>
  ));
}

// 5. "The Full Story": the resume typeset as a dark screenplay page.
export default function FullStory() {
  const { person, achievements, certifications, education, experience, projects, derived } = usePortfolioData();
  const STATS = derived.resumeStats();
  const SKILL_LINES = derived.resumeSkillLines();
  const professionalProjects = projects.filter((p) => p.collection === 'professional');
  const freelanceProjects = projects.filter((p) => p.collection === 'freelance');
  return (
    <section id="resume" className="sec" aria-labelledby="resume-title">
      <SectionHeading id="resume-title" eyebrow="The Screenplay" title="The Full Story" />

      <div className="story">
        <Reveal as="article" className="resume" aria-label={`Resume of ${person.fullName}`}>
          <header className="resume__head">
            <div>
              <p className="rs-starring">Starring</p>
              <p className="resume__name">{person.fullName}</p>
            </div>
            <p className="resume__contact">
              {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
              <span>
                {person.linkedin && (
                  <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn <FiArrowUpRight aria-hidden="true" />
                  </a>
                )}
                {person.github && (
                  <a href={person.github} target="_blank" rel="noopener noreferrer">
                    GitHub <FiArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </span>
            </p>
          </header>

          <div className="resume__cols">
            <div>
              {person.summary && (
                <Block title="Professional Summary">
                  <p className="rs-summary">{person.summary}</p>
                </Block>
              )}

              {education.length > 0 && (
                <Block title="Education">
                  {education.map((e) => (
                    <div className="rs-entry" key={e.institution}>
                      <p className="rs-row">
                        <strong>{e.institution}</strong>
                        <span className="rs-date">{e.dates}</span>
                      </p>
                      <p className="rs-sub">
                        {e.detail}
                        {e.score && ` · ${e.score}`}
                      </p>
                    </div>
                  ))}
                </Block>
              )}

              {experience.length > 0 && (
                <Block title="Work Experience">
                  {experience.map((x) => (
                    <div className="rs-entry" key={x.company}>
                      <p className="rs-row">
                        <strong>
                          {x.company}: {x.role}
                        </strong>
                        <span className="rs-date">{x.dates}</span>
                      </p>
                      {x.location && <p className="rs-sub">{x.location}</p>}
                      <ul className="rs-bullets">
                        {x.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </Block>
              )}

              {professionalProjects.length > 0 && (
                <Block title="Professional Projects">
                  <ProjectEntries items={professionalProjects} />
                </Block>
              )}

              {freelanceProjects.length > 0 && (
                <Block title="Freelance Projects">
                  <ProjectEntries items={freelanceProjects} />
                </Block>
              )}
            </div>

            <div>
              {SKILL_LINES.length > 0 && (
                <Block title="Skills">
                  {SKILL_LINES.map((line) => (
                    <p className="rs-line" key={line.label}>
                      <strong>{line.label}:</strong> {line.value}
                    </p>
                  ))}
                </Block>
              )}
              {achievements.length > 0 && (
                <Block title="Achievements">
                  {achievements.map((a) => (
                    <p className="rs-line" key={a.title}>
                      <strong>
                        {a.title}: {a.issuer}.
                      </strong>{' '}
                      {a.description}
                    </p>
                  ))}
                </Block>
              )}
              {certifications.length > 0 && (
                <Block title="Certifications">
                  <p className="rs-line">{certifications.map((c) => `${c.title} (${c.issuer})`).join(' · ')}</p>
                </Block>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal as="aside" className="story__side">
          <p className="serif story__lead">Experience, skills and selected projects.</p>
          <p className="story__text">Professional summary, work history, selected projects, skills and education.</p>
          {person.resumeUrl && (
            <div className="story__buttons">
              <a className="sbtn sbtn--cream" href={person.resumeUrl} target="_blank" rel="noopener noreferrer">
                <FaPlay aria-hidden="true" /> View Resume
              </a>
              <a className="sbtn sbtn--dark" href={person.resumeUrl} download>
                <FaDownload aria-hidden="true" /> Download Resume
              </a>
            </div>
          )}
          {STATS.length > 0 && (
            <dl className="stats">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Reveal>
      </div>
    </section>
  );
}
