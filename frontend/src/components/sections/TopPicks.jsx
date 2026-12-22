import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Rail from '../ui/Rail';

function PickCard({ pick }) {
  const content = (
    <>
      <span className="pick__rank" aria-hidden="true">
        {pick.rank}
      </span>
      <div className={`pick__poster tone--${pick.color}`}>
        <span className="pick__label">{pick.label}</span>
        <h3 className="pick__title">{pick.title}</h3>
        <p className="pick__stat">{pick.stat}</p>
      </div>
    </>
  );

  if (pick.projectId) {
    return (
      <a className="pick pick--link" href={`#orig-${pick.projectId}`} aria-label={`Number ${pick.rank}: ${pick.title}`}>
        {content}
      </a>
    );
  }

  return (
    <article className="pick" aria-label={`Number ${pick.rank}: ${pick.title}`}>
      {content}
    </article>
  );
}

// 11. "<Name>'s Top Picks": Top-10 rail built from real highlights.
export default function TopPicks() {
  const { person, derived } = usePortfolioData();
  const { topPicks } = derived;
  if (!topPicks.length) return null;
  const possessive = `${person.firstName}${person.firstName.endsWith('S') ? '’' : '’S'}`;

  return (
    <section id="toppicks" className="sec" aria-labelledby="toppicks-title">
      <SectionHeading id="toppicks-title" eyebrow="Top 10 · From the series" title={`${possessive} Top Picks`} />
      <Reveal>
        <Rail label="Top Picks" className="rail--picks" items={topPicks} getKey={(p) => p.rank} renderItem={(p) => <PickCard pick={p} />} />
      </Reveal>
    </section>
  );
}
