import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';

const STORAGE_KEY = 'series-profile';
const ProfileContext = createContext(null);

// localStorage can throw (private mode, blocked storage), so wrap it.
const readSaved = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeSaved = (id) => {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* choice simply isn't remembered */
  }
};

// Remembers which "Who's watching?" profile the visitor picked.
export function ProfileProvider({ children }) {
  const [profileId, setProfileId] = useState(readSaved);
  const { profiles = [] } = usePortfolioData(); // tiles come from the API (or local data)

  const selectProfile = useCallback((id) => {
    setProfileId(id);
    writeSaved(id);
  }, []);

  const value = useMemo(
    () => ({ profile: profiles.find((p) => p.id === profileId) ?? null, selectProfile }),
    [profiles, profileId, selectProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used inside <ProfileProvider>');
  return context;
}
