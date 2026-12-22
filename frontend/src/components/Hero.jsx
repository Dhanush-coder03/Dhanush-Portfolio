import { useState } from 'react';
import { FaDownload, FaInfo, FaPlay } from 'react-icons/fa';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { person as localPerson } from '../data/person';
import Brand from './ui/Brand';

// 3. Hero billboard: solid-red name, metadata chips, summary, actions,
// and a black-and-white portrait bottom-aligned on the right.
export default function Hero({ onPlayIntro }) {
  const { person, derived } = usePortfolioData();
  const CHIPS = derived.heroChips();
  // A wide banner photo (subject on one side) is shown full-bleed behind the text
  const [banner, setBanner] = useState(false);
  const onPhotoLoad = (e) => setBanner(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight > 1.6);
  const PHOTO_CLASS = `shero__photo ${banner ? 'shero__photo--banner' : ''} ${person.heroPhotoProcessed ? '' : 'hero-photo'}`.replace(/\s+/g, ' ');
  return (
    <section id="home" className="shero" aria-labelledby="shero-name">
      <div className="shero__content">
        <Brand size="sm" />
        <h1 id="shero-name" className="shero__name">
          {person.firstName}
        </h1>
        <p className="shero__series">The Series</p>

        <ul className="meta-row" aria-label="At a glance">
          {person.field && <li className="meta-row__badge">{person.field}</li>}
          {CHIPS.map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>

        {person.roleLine.length > 0 && <p className="shero__role">{person.roleLine.join(' · ')}</p>}
        {person.summary && <p className="shero__summary">{person.summary}</p>}

        <div className="shero__actions">
          <button type="button" className="sbtn sbtn--light" onClick={onPlayIntro}>
            <FaPlay aria-hidden="true" /> Play My Story
          </button>
          {person.resumeUrl && (
            <a className="sbtn sbtn--dark" href={person.resumeUrl} download>
              <FaDownload aria-hidden="true" /> View Resume
            </a>
          )}
          <a className="sbtn-round" href="#about" aria-label="More info: about me">
            <FaInfo aria-hidden="true" />
          </a>
        </div>
      </div>

      {person.heroPhoto && (
        <img
          className={PHOTO_CLASS.trim()}
          src={person.heroPhoto}
          alt={person.heroPhotoAlt || `Portrait of ${person.displayName}`}
          loading="eager"
          draggable="false"
          onLoad={onPhotoLoad}
          onError={(e) => {
            if (localPerson.heroPhoto && e.currentTarget.src !== localPerson.heroPhoto) {
              e.currentTarget.src = localPerson.heroPhoto;
            }
          }}
        />
      )}
    </section>
  );
}
