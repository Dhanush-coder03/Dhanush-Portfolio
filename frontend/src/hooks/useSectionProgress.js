import { useEffect, useRef, useState } from 'react';

// How much of each section the visitor has scrolled through (0–1, never
// goes down). Drives the red "watched" bars on Continue Exploring cards.
export function useSectionProgress(ids) {
  const [progress, setProgress] = useState({});
  const seen = useRef({});
  const key = ids.join(',');

  useEffect(() => {
    const list = key.split(',');
    let frame = 0;

    const measure = () => {
      let changed = false;
      const viewBottom = window.innerHeight;
      list.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (viewBottom - rect.top) / Math.max(rect.height, 1)));
        if (ratio - (seen.current[id] ?? 0) > 0.02 || (ratio === 1 && seen.current[id] !== 1)) {
          seen.current[id] = ratio;
          changed = true;
        }
      });
      if (changed) setProgress({ ...seen.current });
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [key]);

  return progress;
}
