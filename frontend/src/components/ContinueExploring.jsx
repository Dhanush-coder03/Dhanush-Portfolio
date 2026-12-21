import { FaPlay } from 'react-icons/fa';
import { useSectionProgress } from '../hooks/useSectionProgress';
import Rail from './ui/Rail';

// One episode card: gradient, ghost glyph, label, title, watched bar.
function EpisodeCard({ episode, progress }) {
  return (
    <a href={`#${episode.section}`} className={`ep tone--${episode.color}`} draggable="false">
      <span className="ep__glyph" aria-hidden="true">
        {episode.glyph}
      </span>
      <span className="ep__play" aria-hidden="true">
        <FaPlay />
      </span>
      <span className="ep__label">Episode {episode.number}</span>
      <strong className="ep__title">{episode.title}</strong>
      <span className="ep__desc">{episode.description}</span>
      <span className="ep__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
      </span>
      <span className="sr-only">{Math.round(progress * 100)}% watched</span>
    </a>
  );
}

// 4. "Continue Exploring": episode rail that jumps to each section.
export default function ContinueExploring({ episodes }) {
  const progress = useSectionProgress(episodes.map((e) => e.section));

  return (
    <section className="explore" aria-labelledby="explore-title">
      <div className="explore__head">
        <h2 id="explore-title" className="row-title">
          Continue Exploring
        </h2>
        <p className="explore__hint">Progress shows what you&apos;ve watched so far</p>
      </div>
      <Rail
        label="Continue Exploring"
        className="rail--episodes"
        items={episodes}
        getKey={(e) => e.section}
        renderItem={(episode) => <EpisodeCard episode={episode} progress={progress[episode.section] ?? 0} />}
      />
    </section>
  );
}
