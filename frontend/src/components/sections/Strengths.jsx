import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

// "My Strengths": a numbered grid of character traits.
export default function Strengths() {
  const { story } = usePortfolioData();

  return (
    <section id="strengths" className="sec" aria-labelledby="strengths-title">
      <SectionHeading id="strengths-title" eyebrow="Character Traits" title="My Strengths" />
      <Reveal as="ul" className="traits">
        {story.strengths.map((s, i) => (
          <li key={s.title} className="trait" style={{ '--i': i }}>
            <span className="trait__num" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="trait__title">{s.title}</h3>
            {s.text && <p className="trait__text">{s.text}</p>}
          </li>
        ))}
      </Reveal>
    </section>
  );
}
