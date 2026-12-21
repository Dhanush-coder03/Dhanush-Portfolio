import Reveal from './Reveal';
import GhostText from './GhostText';

// Red dashed eyebrow + huge condensed cream heading (+ optional right hint).
export default function SectionHeading({ id, eyebrow, title, hint }) {
  return (
    <Reveal as="header" className="sh">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="sh__title ghost">
          <GhostText text={title} />
        </h2>
      </div>
      {hint && <p className="sh__hint">{hint}</p>}
    </Reveal>
  );
}
