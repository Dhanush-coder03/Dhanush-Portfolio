import { useEffect, useState } from 'react';

// Returns window.scrollY, throttled to one update per animation frame.
export function useScrollPosition() {
  const [scrollY, setScrollY] = useState(() => window.scrollY);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return scrollY;
}
