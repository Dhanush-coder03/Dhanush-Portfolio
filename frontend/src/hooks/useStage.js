import { useCallback, useEffect, useState } from 'react';

const SEEN_KEY = 'series-intro-seen';

const introSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* storage blocked: intro just plays again next load */
  }
};

// Longest homepage entrance animation (see .app--entering in styles.css)
const ENTRANCE_MS = 3200;

// App flow: opening titles -> "Who's watching?" -> the series.
// The intro plays once per browser session and can be replayed; it always
// ends on the profile screen, and picking a profile opens the series.
export function useStage(hasProfile) {
  const [stage, setStage] = useState(() => (!introSeen() ? 'intro' : hasProfile ? 'main' : 'profiles'));
  const [introKey, setIntroKey] = useState(0);

  // true once the profile screen is mounted underneath the intro's last scene
  const [revealing, setRevealing] = useState(false);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    if (!entering) return undefined;
    const timer = setTimeout(() => setEntering(false), ENTRANCE_MS);
    return () => clearTimeout(timer);
  }, [entering]);

  const revealProfiles = useCallback(() => {
    markSeen();
    setRevealing(true);
    window.scrollTo(0, 0);
  }, []);

  const finishIntro = useCallback(() => {
    markSeen();
    setStage((s) => (s === 'intro' ? 'profiles' : s));
    setRevealing(false);
  }, []);

  const replayIntro = useCallback(() => {
    setIntroKey((k) => k + 1);
    setRevealing(false);
    setEntering(false);
    setStage('intro');
    window.scrollTo(0, 0);
  }, []);

  const showProfiles = useCallback(() => setStage('profiles'), []);

  // A profile was picked: open the series with the hero's entrance
  const enterSeries = useCallback(() => {
    setStage('main');
    setRevealing(false);
    setEntering(true);
    window.scrollTo(0, 0);
  }, []);

  return { stage, introKey, revealing, entering, revealProfiles, finishIntro, replayIntro, showProfiles, enterSeries };
}
