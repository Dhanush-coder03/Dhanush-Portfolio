import { usePortfolioData } from '../hooks/usePortfolioData';
import ProfileArt, { profileName } from './ui/ProfileArt';

// 1. "Who's watching?": picks which section order plays first.
export default function ProfileGate({ onSelect }) {
  const { person, profiles } = usePortfolioData();
  return (
    <main className="gate">
      <h1 className="gate__title">Who&apos;s watching?</h1>
      <ul className="gate__list">
        {profiles.map((profile, i) => (
          <li key={profile.id} style={{ '--i': i }}>
            <button type="button" className="gate__tile" onClick={() => onSelect(profile.id)}>
              <span className="gate__art">
                <ProfileArt profile={profile} />
                {profile.badge && <span className="gate__badge">{profile.badge}</span>}
              </span>
              <span className="gate__name">{profileName(profile, person)}</span>
              <span className="gate__caption">{profile.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="gate__note">
        Every profile watches the same true story of {person.displayName}. It only changes what plays first.
      </p>
    </main>
  );
}
