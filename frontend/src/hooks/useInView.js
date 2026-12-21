import { useEffect, useRef, useState } from 'react';

// One shared IntersectionObserver for every reveal on the page.
const listeners = new Map();
let observer = null;

const getObserver = () => {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        listeners.get(entry.target)?.();
        observer.unobserve(entry.target);
        listeners.delete(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  return observer;
};

// Returns [ref, inView]. inView flips to true once and stays true.
export function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const obs = getObserver();
    listeners.set(el, () => setInView(true));
    obs.observe(el);
    return () => {
      obs.unobserve(el);
      listeners.delete(el);
    };
  }, []);

  return [ref, inView];
}
