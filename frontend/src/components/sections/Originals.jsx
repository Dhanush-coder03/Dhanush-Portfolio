import { useState } from 'react';
import { FaChevronDown, FaGithub, FaPlay } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { ORIGINAL_COLLECTIONS } from '../../data/projects';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Rail from '../ui/Rail';
import Brand from '../ui/Brand';
import { LineArt } from '../ui/LineArt';

const MORE = { id: '__more' };

function OriginalPanel({ project }) {
  const [open, setOpen] = useState(false);
  const hasDetails = Boolean(project.expandedDescription || project.expandedBullets?.length);
  const detailsId = `orig-details-${project.id}`;

  return (
    <article id={`orig-${project.id}`} className={`orig orig--compact tone--${project.theme}`}>
      <LineArt kind={project.art} className="orig__art" />
      <div className="orig__top">
        <div className="orig__top-left">
          <Brand word="ORIGINAL" size="xs" />
          {project.badge && <span className="orig__badge">{project.badge}</span>}
        </div>
        {project.year && <span className="orig__year">{project.year}</span>}
      </div>
      <div className="orig__body">
        <p className="orig__cat">{project.subtitle || project.category.join(' · ')}</p>
        <h3 className="orig__title">{project.title}</h3>
        {project.roles?.length > 0 && (
          <div className="orig__roles">
            {project.roles.map((r) => (
              <p key={r}>{r}</p>
            ))}
          </div>
        )}
        <p className="orig__desc">{project.description}</p>
        {project.parentId && (
          <a className="orig__parent-link" href={`#orig-${project.parentId}`}>
            Part of Multi-Vendor Business Platform →
          </a>
        )}
        {hasDetails && (
          <div className="orig__detail-wrap">
            <button
              type="button"
              className="orig__toggle"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((v) => !v)}
            >
              <span>{open ? 'Hide details' : 'View details'}</span>
              <FaChevronDown className={`orig__chev ${open ? 'is-open' : ''}`} aria-hidden="true" />
            </button>
            {open && (
              <div id={detailsId} className="orig__details">
                {project.expandedDescription && <p className="orig__desc">{project.expandedDescription}</p>}
                {project.expandedBullets?.length > 0 && (
                  <ul className="rs-bullets orig__bullets">
                    {project.expandedBullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
        <ul className="orig__tech" aria-label="Tech used">
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {(project.link || project.repo) && (
          <div className="orig__actions">
            {project.link && (
              <a className="sbtn sbtn--cream" href={project.link} target="_blank" rel="noopener noreferrer" draggable="false">
                <FaPlay aria-hidden="true" /> View Project
              </a>
            )}
            {project.repo && (
              <a className="sbtn sbtn--dark" href={project.repo} target="_blank" rel="noopener noreferrer" draggable="false">
                <FaGithub aria-hidden="true" /> GitHub <FiArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function MoreCard() {
  const { person } = usePortfolioData();
  return (
    <a className="orig-more" href={person.github} target="_blank" rel="noopener noreferrer" draggable="false">
      <FaGithub aria-hidden="true" />
      <span>More on GitHub</span>
      <FiArrowUpRight aria-hidden="true" />
    </a>
  );
}

// 8. "Originals": three labelled cinematic collections with independent rails.
export default function Originals() {
  const { person, projects } = usePortfolioData();

  return (
    <section id="originals" className="sec" aria-labelledby="originals-title">
      <SectionHeading id="originals-title" eyebrow="Streaming Now" title="Originals" />
      <div className="orig-collections">
        {ORIGINAL_COLLECTIONS.map((col) => {
          const group = projects.filter((p) => p.collection === col.id);
          if (!group.length) return null;
          const items = col.id === 'more' && person.github ? [...group, MORE] : group;
          const toolbar = (
            <div className="orig-col__head">
              <p className="eyebrow">{col.eyebrow}</p>
              <h3 className="orig-col__title">
                {col.title} <span className="orig-col__count">{group.length}</span>
              </h3>
            </div>
          );
          return (
            <Reveal key={col.id} className="orig-col">
              <Rail
                label={col.title}
                className="rail--originals"
                items={items}
                toolbar={toolbar}
                renderItem={(item) => (item === MORE ? <MoreCard /> : <OriginalPanel project={item} />)}
              />
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
