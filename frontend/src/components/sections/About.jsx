import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Portrait from '../ui/Portrait';

// 9. "The Pilot / About Me": portrait card + serif pull-quote + facts.
export default function About() {
  const { person } = usePortfolioData();
  return (
    <section id="about" className="sec" aria-labelledby="about-title">
      <SectionHeading id="about-title" eyebrow="The Pilot" title="About Me" />

      <div className="about">
        <Reveal className="about__card">
          <Portrait className="about__portrait" />
          <p className="about__caption">
            <span>Starring</span>
            <strong>{person.displayName}</strong>
          </p>
          {person.since && <span className="about__tag">S01 · {person.since}</span>}
        </Reveal>

        <Reveal className="about__text">
          {person.quote && (
            <blockquote className="about__quote">
              <p>&ldquo;{person.quote}&rdquo;</p>
              <footer>{person.fullName}</footer>
            </blockquote>
          )}

          {person.facts.length > 0 && (
            <dl className="facts">
              {person.facts.map((f, i) => (
                <div key={f.label} style={{ '--i': i }}>
                  <dt>{f.label}</dt>
                  <dd>
                    <strong>{f.value}</strong>
                    {f.sub && <span>{f.sub}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {person.interests.length > 0 && (
            <div className="interests">
              <p className="facts__label">Interests</p>
              <ul>
                {person.interests.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
