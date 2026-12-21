import { BsStars } from 'react-icons/bs';
import { usePortfolioData } from '../../hooks/usePortfolioData';

// The square artwork for a "Who's watching?" profile (also used in the navbar).
export default function ProfileArt({ profile, size = 'lg' }) {
  const { person } = usePortfolioData();
  return (
    <span className={`part part--${profile.id} part--${size}`} aria-hidden="true">
      {profile.kind === 'portrait' && person.portrait && <img src={person.portrait} alt="" draggable="false" />}
      {profile.kind === 'portrait' && !person.portrait && <span className="part__glyph">{person.initial}</span>}
      {profile.kind === 'letter' && <span className="part__glyph part__glyph--condensed">{profile.glyph}</span>}
      {profile.kind === 'code' && <span className="part__glyph">{profile.glyph}</span>}
      {profile.kind === 'sparkle' && <BsStars className="part__icon" />}
    </span>
  );
}

// Display name for a profile ("me" uses the person's name)
export const profileName = (profile, person) => profile.name ?? person.displayName.split(' ')[0];
