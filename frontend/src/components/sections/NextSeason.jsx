import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

// "Next Season": professional goal + personal dream, then a closing line.
export default function NextSeason() {
  const { story } = usePortfolioData();
  const { cards, closing } = story.goals;

  return (
    <section id="goals" className="sec" aria-labelledby="goals-title">
      <SectionHeading id="goals-title" eyebrow="Dreams & Goals" title="Next Season" />
      <Reveal className="goals">
        {cards.map((c, i) => (
          <article key={c.kicker} className={`goal tone--${c.tone || 'red'}`} style={{ '--i': i }}>
            <span className="goal__badge">Coming soon</span>
            <p className="goal__kicker">{c.kicker}</p>
            <p className="goal__text">{c.text}</p>
          </article>
        ))}
      </Reveal>
      {closing && (
        <Reveal as="p" className="goals__closing">
          {closing}
        </Reveal>
      )}
    </section>
  );
}
