import { FaGithub, FaPlay } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Rail from '../ui/Rail';
import Brand from '../ui/Brand';
import { LineArt } from '../ui/LineArt';

const MORE = { id: '__more' };

function OriginalPanel({ project }) {
  return (
    <article className={`orig tone--${project.theme}`}>
      <LineArt kind={project.art} className="orig__art" />
      <div className="orig__top">
        <Brand word="ORIGINAL" size="xs" />
        {project.year && <span className="orig__year">{project.year}</span>}
      </div>
      <div className="orig__body">
        <p className="orig__cat">{project.category.join(' · ')}</p>
        <h3 className="orig__title">{project.title}</h3>
        {project.roles?.length > 0 && (
          <div className="orig__roles">
            {project.roles.map((r) => (
              <p key={r}>{r}</p>
            ))}
          </div>
        )}
        <p className="orig__desc">{project.expandedDescription || project.description}</p>
        {project.expandedBullets?.length > 0 && (
          <ul className="rs-bullets orig__bullets">
            {project.expandedBullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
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

// 8. "Originals": huge cinematic project panels + a scrubber line.
export default function Originals() {
  const { person, projects } = usePortfolioData();
  const items = person.github ? [...projects, MORE] : projects;

  return (
    <section id="originals" className="sec" aria-labelledby="originals-title">
      <SectionHeading id="originals-title" eyebrow="Streaming Now" title="Originals" />
      <Reveal>
        <Rail
          label="Originals"
          className="rail--originals"
          items={items}
          scrubber="Originals"
          renderItem={(item) => (item === MORE ? <MoreCard /> : <OriginalPanel project={item} />)}
        />
      </Reveal>
    </section>
  );
}
