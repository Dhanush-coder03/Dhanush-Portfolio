import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

// "Origin Story": education and the move from finance into software,
// as three numbered chapters on a red timeline.
export default function OriginStory() {
  const { story } = usePortfolioData();
  const { headline, beats } = story.origin;

  return (
    <section id="origin" className="sec" aria-labelledby="origin-title">
      <SectionHeading id="origin-title" eyebrow="Origin Story" title="Where It Began" />
      {headline && (
        <Reveal as="p" className="origin__headline">
          {headline}
        </Reveal>
      )}
      <Reveal as="ol" className="origin">
        {beats.map((b, i) => (
          <li key={b.title} className="origin__beat" style={{ '--i': i }}>
            <span className="origin__num" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="origin__kicker">{b.kicker}</p>
            <h3 className="origin__title">{b.title}</h3>
            <p className="origin__meta">
              {b.when}
              {b.where && <span> · {b.where}</span>}
            </p>
            <p className="origin__text">{b.text}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
