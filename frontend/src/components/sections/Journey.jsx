import { useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import { pad2 } from '../../utils/derive';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

function EpisodeCard({ episode, seasonNo, index }) {
  const no = pad2(index + 1);
  return (
    <article className={`jep tone--${episode.color}`} style={{ '--i': index }}>
      <div className="jep__top">
        <span className="jep__label">
          S{seasonNo} <span>Episode {no}</span>
        </span>
        <span className="jep__ghost" aria-hidden="true">
          E{no}
        </span>
        <h4 className="jep__title">{episode.title}</h4>
      </div>
      <div className="jep__body">
        <p className="jep__tag">{episode.tag}</p>
        <p className="jep__summary">{episode.summary}</p>
        {episode.chips?.length > 0 && (
          <ul className="jep__chips">
            {episode.chips.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
        <span className="jep__play" aria-hidden="true">
          <FaPlay />
        </span>
      </div>
    </article>
  );
}

// 10. "My Journey": season tabs, then that season's episode cards.
export default function Journey() {
  const { seasons } = usePortfolioData();
  const [activeId, setActiveId] = useState(seasons[seasons.length - 1]?.id);
  const index = Math.max(0, seasons.findIndex((s) => s.id === activeId));
  const season = seasons[index];
  const seasonNo = pad2(index + 1);

  return (
    <section id="journey" className="sec" aria-labelledby="journey-title">
      <SectionHeading
        id="journey-title"
        eyebrow={`${seasons.length} Seasons`}
        title="My Journey"
        hint="Every stage of the story, told as a season. Pick one to see its episodes."
      />

      <Reveal>
        <div className="seasons" role="tablist" aria-label="Seasons">
          {seasons.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === season.id}
              aria-controls="season-panel"
              className={`season-tab ${s.id === season.id ? 'is-active' : ''}`}
              onClick={() => setActiveId(s.id)}
            >
              <span>Season {pad2(i + 1)}</span>
              {s.title}
            </button>
          ))}
        </div>

        <div id="season-panel" role="tabpanel" aria-label={`Season ${seasonNo}: ${season.title}`} key={season.id} className="season">
          <div className="season__head">
            <h3 className="season__title">
              <span className="season__ghost" aria-hidden="true">
                S{seasonNo}
              </span>
              {season.title}
            </h3>
            <p className="season__meta">
              {season.years} · {season.episodes.length} Episode{season.episodes.length > 1 ? 's' : ''}
            </p>
          </div>
          {season.description && <p className="season__desc">{season.description}</p>}
          <div className="season__eps">
            {season.episodes.map((ep, i) => (
              <EpisodeCard key={ep.title} episode={ep} seasonNo={seasonNo} index={i} />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
