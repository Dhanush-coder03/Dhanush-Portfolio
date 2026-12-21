import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../utils/motion';
import { createIntroAudio } from './introAudio';
import { createLightScene, hasWebGL, perfTier } from './lightScene';
import './intro.css';

// =====================================================================
// Opening titles: black -> red light -> NAME -> light-ribbon flight ->
// SOFTWARE ENGINEER / THE SERIES BEGINS -> "Who's watching?". About 8 seconds.
//
//   onReveal  mount the profile screen underneath (last scene, or on skip)
//   onDone    the intro has finished and can be unmounted
// =====================================================================

const NAME = 'DHANUSH S';
const TITLE = 'SOFTWARE ENGINEER';
const TAGLINE = 'Every developer has a story. This is mine.';
const SUBTITLE = 'THE SERIES BEGINS';
const NAME_FONT = "Anton, 'Bebas Neue', Impact, 'Arial Narrow', sans-serif";
const FONT_TIMEOUT = 1200; // never hold a black screen longer than this for fonts

const loadFonts = () => {
  if (!document.fonts?.load) return Promise.resolve();
  const wait = new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT));
  const fonts = Promise.all([
    document.fonts.load('400 100px Anton', NAME),
    document.fonts.load("400 100px 'Bebas Neue'", TITLE),
  ]).catch(() => {});
  return Promise.race([fonts, wait]);
};

const letters = (text, className) =>
  [...text].map((ch, i) => (
    <span key={i} className={className}>
      {ch === ' ' ? ' ' : ch}
    </span>
  ));

// Each title letter carries a pre-blurred copy. Cross-fading it into the sharp
// one gives a focus pull without animating filter: blur(), which is very slow.
const focusLetters = (text) =>
  [...text].map((ch, i) => (
    <span key={i} className="cin__ch">
      <span className="cin__chBlur">{ch}</span>
      <span className="cin__chSharp">{ch}</span>
    </span>
  ));

const SeriesTitles = () => (
  <div className="cin__titles">
    <p className="cin__title">
      <span className="cin__titleText">{focusLetters(TITLE)}</span>
      <span className="cin__titleShine">{TITLE}</span>
    </p>
    <p className="cin__tagline">{TAGLINE}</p>
    <p className="cin__subtitle">
      <span className="cin__rule cin__rule--left" />
      <span className="cin__subtitleText">{letters(SUBTITLE, 'cin__sub')}</span>
      <span className="cin__rule cin__rule--right" />
    </p>
  </div>
);

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Resolves once frames are smooth again (or after `max` ms).
async function framesSettled(max) {
  const began = performance.now();
  let last = began;
  let smooth = 0;
  while (smooth < 4 && last - began < max) {
    await nextFrame();
    const now = performance.now();
    smooth = now - last < 34 ? smooth + 1 : 0;
    last = now;
  }
}

export default function CinematicIntro({ onReveal, onDone }) {
  const rootRef = useRef(null);
  const skipRef = useRef(() => {});
  const callbacks = useRef({ onReveal, onDone });
  callbacks.current = { onReveal, onDone };

  useEffect(() => {
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const reduced = prefersReducedMotion();
    const audio = reduced ? null : createIntroAudio();
    let scene = null;
    let canvas = null;
    let tl = null;
    let cancelled = false;
    let finished = false;
    let revealed = false;

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = 'hidden'; // no scrolling behind the titles

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      callbacks.current.onReveal?.();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      callbacks.current.onDone?.();
    };

    const skip = () => {
      if (finished || cancelled || root.dataset.skipped) return;
      root.dataset.skipped = 'true';
      tl?.kill();
      scene?.stop();
      audio?.fadeOut(0.3);
      reveal();
      gsap.to(root, { opacity: 0, duration: 0.45, ease: 'power1.out', onComplete: finish });
    };
    skipRef.current = skip;

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        skip();
      }
    };
    const unlockAudio = () => audio?.resume();
    const onResize = () => scene?.resize();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('resize', onResize);

    const tick = (_time, deltaMs) => scene?.render(Math.min(deltaMs, 100) / 1000);

    const start = async () => {
      await loadFonts();
      if (cancelled || root.dataset.skipped) return;

      if (!reduced && hasWebGL()) {
        try {
          // A fresh canvas per run: a disposed WebGL context can't be reused
          canvas = document.createElement('canvas');
          q('.cin__canvas')[0].append(canvas);
          scene = createLightScene(canvas, { name: NAME, fontFamily: NAME_FONT, tier: perfTier() });
          gsap.ticker.add(tick);
        } catch (error) {
          if (import.meta.env.DEV) console.warn('Intro: WebGL scene failed, using the CSS version.', error);
          scene = null;
        }
      }
      if (!scene) root.classList.add('cin--css');

      // Still black: paint every layer once, so no GPU compilation lands in
      // the middle of a scene.
      root.classList.add('cin--warm');
      await nextFrame();
      await framesSettled(1500);
      root.classList.remove('cin--warm');
      await framesSettled(700); // the plain black screen is a new layer setup too
      if (cancelled || root.dataset.skipped) return;
      root.classList.add('cin--playing');

      tl = reduced ? buildReducedTimeline(q, { root, reveal, finish }) : buildTimeline(q, { root, scene, audio, reveal, finish });
      // Dev only: lets automated checks seek to a frame
      if (import.meta.env.DEV) window.__introTimeline = tl;
      tl.play(0);
    };
    start();

    return () => {
      cancelled = true;
      tl?.kill();
      gsap.ticker.remove(tick);
      gsap.killTweensOf(root);
      gsap.killTweensOf(q('*'));
      scene?.dispose();
      scene = null;
      canvas?.remove();
      audio?.close();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('resize', onResize);
      html.style.overflow = previousOverflow;
      delete root.dataset.skipped;
      root.classList.remove('cin--css', 'cin--warm', 'cin--playing');
      if (import.meta.env.DEV) delete window.__introTimeline;
    };
  }, []);

  return (
    <section ref={rootRef} className="cin" aria-label={`Opening titles: ${NAME}. ${TITLE}. ${TAGLINE} ${SUBTITLE}.`}>
      <div className="cin__stage" aria-hidden="true">
        <div className="cin__canvas" />

        {/* CSS version of the name (no WebGL / reduced motion) */}
        <div className="cin__css">
          <span className="cin__beam" />
          <p className="cin__name">{letters(NAME, 'cin__nameLetter')}</p>
        </div>

        <SeriesTitles />

        <span className="cin__vignette" />
        <span className="cin__grain" />
      </div>

      <span className="cin__bloom" aria-hidden="true" />

      <button type="button" className="cin__skip" onClick={() => skipRef.current()}>
        Skip Intro
      </button>
    </section>
  );
}

function titleScene(tl, q, at) {
  const chars = q('.cin__ch');
  const mid = (chars.length - 1) / 2;
  const subs = q('.cin__sub');
  const subMid = (subs.length - 1) / 2;
  const spread = () => Math.min(window.innerWidth * 0.028, 34);
  tl.set(q('.cin__titles'), { autoAlpha: 1 }, at)
    // Wide tracking pulls in while the focus lands
    .fromTo(
      chars,
      { x: (i) => (i - mid) * spread() },
      { x: 0, duration: 1, ease: 'power3.out', stagger: { each: 0.022, from: 'center' } },
      at,
    )
    .fromTo(q('.cin__chBlur'), { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'sine.out', stagger: { each: 0.022, from: 'center' } }, at)
    .fromTo(q('.cin__chSharp'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'sine.inOut', stagger: { each: 0.022, from: 'center' } }, at + 0.22)
    .to(q('.cin__chBlur'), { opacity: 0, duration: 0.45, ease: 'sine.inOut', stagger: { each: 0.022, from: 'center' } }, at + 0.45)
    .fromTo(q('.cin__titles'), { scale: 0.97 }, { scale: 1.03, duration: 2.5, ease: 'none' }, at)
    .set(q('.cin__titleShine'), { opacity: 1 }, at + 1.15)
    .fromTo(
      q('.cin__titleShine'),
      { backgroundPosition: '130% 0' },
      { backgroundPosition: '-30% 0', duration: 1.05, ease: 'power1.inOut' },
      at + 1.15,
    )
    .fromTo(
      q('.cin__tagline'),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
      at + 0.95,
    )
    .fromTo(
      subs,
      { opacity: 0, x: (i) => (i - subMid) * 7 },
      { opacity: 1, x: 0, duration: 0.75, ease: 'power3.out' },
      at + 1.45,
    )
    .fromTo(q('.cin__rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.inOut' }, at + 1.55);
}

// --------------------------------------------------------------------
// Full 8-second sequence
// --------------------------------------------------------------------

function buildTimeline(q, { root, scene, audio, reveal, finish }) {
  const tl = gsap.timeline({ paused: true, onComplete: finish });
  const cue = (fn, at) => tl.call(() => audio && fn(audio), null, at);

  // Scene 1 (0.0-1.0): red light formation
  cue((a) => a.tension(1.0), 0.05);
  if (scene) {
    const S = scene.state;
    const W = scene.nameWidth;
    const step = Math.min(0.13, 0.8 / Math.max(S.letters.length - 1, 1));
    const assembled = 1 + step * (S.letters.length - 1) + 0.85; // ~2.6s

    tl.to(S, { ambient: 1, duration: 1.1, ease: 'sine.inOut' }, 0)
      .to(S, { dust: 1, duration: 1.4, ease: 'sine.out' }, 0.15)
      .to(S, { beam: 0.32, duration: 0.35, ease: 'power2.out' }, 0.15)
      .to(S, { beam: 1.15, beamW: 0.0028, duration: 0.5, ease: 'power2.in' }, 0.5)
      .to(S, { emerge: 1, duration: 0.95, ease: 'power2.out' }, 0.38)
      .to(S, { emergeA: 0.9, duration: 0.35, ease: 'sine.out' }, 0.38)

      // Scene 2 (1.0-3.0): DHANUSH assembles letter by letter, D -> H
      .to(S, { beam: 0.14, beamW: 0, duration: 0.7, ease: 'power2.out' }, 1.0)
      .to(S, { emergeA: 0, duration: 0.6, ease: 'sine.in' }, 1.0)
      .to(S.letters, { p: 1, duration: 0.85, ease: 'none', stagger: step }, 1.0)
      .to(S, { halo: 0.55, duration: 1.3, ease: 'sine.in' }, 1.2)
      .to(S, { halo: 1, duration: 0.12, ease: 'power2.out' }, assembled - 0.12)
      .to(S, { halo: 0.6, duration: 0.5, ease: 'power2.out' }, assembled)
      .to(S, { camK: 0.96, camX: 0.25, camY: 0.05, rotY: 0, rotX: 0, duration: 2, ease: 'sine.inOut' }, 1.0)
      .to(S, { beam: 0, duration: 0.5 }, 2.0)
      .fromTo(S, { sweep: -W * 0.8 }, { sweep: W * 0.8, duration: 0.8, ease: 'power1.inOut', immediateRender: false }, 2.25)

      // Scene 3 (3.0-4.5): through the letters, into the tunnel of light
      .to(S, { fly: 1, duration: 1.55, ease: 'power2.in' }, 3.0)
      .to(S, { explode: 1, duration: 0.95, ease: 'power2.in' }, 3.0)
      .to(S, { tunnel: 1, duration: 0.5, ease: 'sine.in' }, 3.05)
      .to(S, { roll: 0.14, duration: 1.5, ease: 'sine.in' }, 3.0)
      .to(S, { halo: 0, duration: 0.5 }, 3.1)
      .to(S, { ambient: 0.25, duration: 0.6 }, 3.0)
      .to(q('.cin__canvas'), { opacity: 0, duration: 0.4, ease: 'power1.in' }, 4.1)
      .call(() => scene.stop(), null, 4.52);
  } else {
    // Lightweight version without WebGL
    const chars = q('.cin__nameLetter');
    const step = Math.min(0.12, 0.8 / Math.max(chars.length - 1, 1));
    tl.set(q('.cin__css'), { autoAlpha: 1 }, 0)
      .fromTo(q('.cin__beam'), { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.9, ease: 'power2.inOut' }, 0.1)
      .to(q('.cin__beam'), { opacity: 0, scaleX: 6, duration: 0.7, ease: 'power2.out' }, 1.0)
      .fromTo(
        chars,
        { opacity: 0, scaleY: 2.4, y: (i) => (i % 2 ? -90 : 90), filter: 'blur(10px)', clipPath: 'inset(0% 0% 100% 0%)' },
        {
          opacity: 1,
          scaleY: 1,
          y: 0,
          filter: 'blur(0px)',
          clipPath: 'inset(-10% -10% -10% -10%)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: step,
        },
        1.0,
      )
      .to(q('.cin__name'), { scale: 1.05, duration: 2, ease: 'sine.inOut' }, 1.0)
      .to(q('.cin__name'), { scale: 9, opacity: 0, filter: 'blur(10px)', duration: 1.3, ease: 'power3.in' }, 3.0)
      .set(q('.cin__css'), { autoAlpha: 0 }, 4.4);
  }
  cue((a) => a.impact(0.45), 1.0);
  cue((a) => a.whoosh(0.9, -0.5, 0.22), 1.05);
  cue((a) => a.impact(1), 2.5);
  cue((a) => a.whoosh(1.1, 0.7, 0.5), 3.0);
  cue((a) => a.whoosh(0.8, -0.8, 0.45), 3.45);
  cue((a) => a.whoosh(0.6, 0.6, 0.35), 3.85);

  // Scene 4 (4.5-6.8): the series title
  cue((a) => a.atmosphere(2.4), 4.45);
  cue((a) => a.impact(0.35), 4.55);
  titleScene(tl, q, 4.5);

  // Scene 5 (6.8-8.2): the camera pushes into the title, a deep red light
  // blooms in the dark and dissolves into "Who's watching?"
  cue((a) => a.fadeOut(1.2), 6.8);
  tl.to(q('.cin__skip'), { autoAlpha: 0, duration: 0.3 }, 6.8)
    .to(q('.cin__titles'), { scale: 1.35, opacity: 0, duration: 0.7, ease: 'power2.in' }, 6.8)
    .fromTo(q('.cin__bloom'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'sine.out' }, 7.0)
    .call(reveal, null, 7.15)
    .set(root, { pointerEvents: 'none' }, 7.3)
    .to(q('.cin__stage'), { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, 7.3)
    .to(q('.cin__bloom'), { opacity: 0, scale: 1.6, duration: 0.9, ease: 'power2.out' }, 7.4);

  return tl;
}

// --------------------------------------------------------------------
// prefers-reduced-motion: short, opacity-only version
// --------------------------------------------------------------------

function buildReducedTimeline(q, { root, reveal, finish }) {
  return gsap
    .timeline({ paused: true, onComplete: finish })
    .set(q('.cin__css'), { autoAlpha: 1 }, 0)
    .fromTo(q('.cin__name'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.1)
    .to(q('.cin__name'), { opacity: 0, duration: 0.4 }, 1.6)
    .set(q('.cin__titles'), { autoAlpha: 1, opacity: 0 }, 2.0)
    .to(q('.cin__titles'), { opacity: 1, duration: 0.5 }, 2.0)
    .call(reveal, null, 3.6)
    .set(root, { pointerEvents: 'none' }, 3.7)
    .to(root, { opacity: 0, duration: 0.6 }, 3.7);
}
