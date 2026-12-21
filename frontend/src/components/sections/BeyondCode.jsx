import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

// Three stumps and bails: faint line art behind the player card
function Stumps() {
  return (
    <svg className="beyond__stumps" viewBox="0 0 120 160" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M30 30v120M60 30v120M90 30v120" />
        <path d="M28 24h30M62 24h30" />
        <path d="M10 150h100" opacity=".5" />
      </g>
    </svg>
  );
}

// "Beyond the Code": cricket, the other side of the character.
export default function BeyondCode() {
  const { story } = usePortfolioData();
  const { headline, text, stats, lessons, interests } = story.beyond;

  return (
    <section id="beyond" className="sec" aria-labelledby="beyond-title">
      <SectionHeading id="beyond-title" eyebrow="Beyond the Code" title="My Other Side" />
      <div className="beyond">
        <Reveal className="beyond__story">
          <p className="beyond__headline">{headline}</p>
          {text.map((t) => (
            <p key={t} className="beyond__text">
              {t}
            </p>
          ))}
          {lessons.length > 0 && (
            <div className="interests">
              <p className="facts__label">What the game taught me</p>
              <ul>
                {lessons.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>

        <Reveal className="beyond__card">
          <Stumps />
          <p className="beyond__cardKicker">Player Profile</p>
          <dl className="beyond__stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          {interests.length > 0 && <p className="beyond__also">Also into: {interests.join(' · ')}</p>}
        </Reveal>
      </div>
    </section>
  );
}
