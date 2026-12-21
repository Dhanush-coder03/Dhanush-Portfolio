import { Component, lazy, Suspense, useCallback } from 'react';
import { useProfile } from './context/ProfileContext';
import { useStage } from './hooks/useStage';
import { usePortfolioData } from './hooks/usePortfolioData';
import PageSkeleton from './components/PageSkeleton';
import ProfileGate from './components/ProfileGate';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContinueExploring from './components/ContinueExploring';
import FullStory from './components/sections/FullStory';
import TopMoments from './components/sections/TopMoments';
import SkillUniverse from './components/sections/SkillUniverse';
import Originals from './components/sections/Originals';
import About from './components/sections/About';
import Journey from './components/sections/Journey';
import TopPicks from './components/sections/TopPicks';
import Finale from './components/sections/Finale';
import OriginStory from './components/sections/OriginStory';
import Strengths from './components/sections/Strengths';
import BeyondCode from './components/sections/BeyondCode';
import NextSeason from './components/sections/NextSeason';

// Opening titles (GSAP + Three.js): own chunk, loaded only when the intro plays.
const loadIntro = () => import('./components/intro/CinematicIntro');
const CinematicIntro = lazy(loadIntro);

// Section id -> component. Order comes from the selected profile.
const SECTIONS = {
  resume: FullStory,
  moments: TopMoments,
  skills: SkillUniverse,
  originals: Originals,
  about: About,
  journey: Journey,
  toppicks: TopPicks,
  origin: OriginStory,
  strengths: Strengths,
  beyond: BeyondCode,
  goals: NextSeason,
};

// First visit only: wait for the content (API or fallback) before starting
// the intro/profile flow, so the saved profile and section order are known.
export default function App() {
  const { status } = usePortfolioData();
  return status === 'loading' ? <PageSkeleton /> : <Series />;
}

function Series() {
  const { profile, selectProfile } = useProfile();
  const { derived } = usePortfolioData();
  const { stage, introKey, revealing, entering, revealProfiles, finishIntro, replayIntro, showProfiles, enterSeries } =
    useStage(Boolean(profile));

  const handleSelect = useCallback(
    (id) => {
      selectProfile(id);
      enterSeries();
    },
    [selectProfile, enterSeries],
  );

  const introPlaying = stage === 'intro';
  // The profile screen also sits under the intro's final dissolve; it keeps the
  // same slot in the tree so it is not remounted when the intro unmounts.
  const showGate = introPlaying ? revealing : stage === 'profiles' || !profile;

  let screen = null;
  if (showGate) {
    screen = <ProfileGate onSelect={handleSelect} />;
  } else if (!introPlaying) {
    screen = (
      <div className={entering ? 'app app--entering' : 'app'}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar profile={profile} onSwitchProfile={showProfiles} />
        <main id="main">
          <Hero onPlayIntro={replayIntro} />
          <ContinueExploring episodes={derived.orderedEpisodes(profile.order)} />
          {derived.orderedSections(profile.order).map((id) => {
            const Section = SECTIONS[id];
            return <Section key={id} />;
          })}
        </main>
        <Finale onReplay={replayIntro} />
      </div>
    );
  }

  return (
    <>
      {screen}
      {introPlaying && (
        <IntroBoundary key={introKey} onFail={finishIntro}>
          <Suspense fallback={<div className="intro-hold" />}>
            <CinematicIntro onReveal={revealProfiles} onDone={finishIntro} />
          </Suspense>
        </IntroBoundary>
      )}
    </>
  );
}

// If the intro chunk can't load (offline, blocked), go straight to the profile screen.
class IntroBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
