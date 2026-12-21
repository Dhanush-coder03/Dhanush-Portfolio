import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

const EDGE = 4; // px slack before an arrow counts as available
const DRAG_THRESHOLD = 6; // px before a press becomes a drag
const FRICTION = 0.94; // inertia decay per frame

// Horizontal rail: arrow state, scroll progress, pages, and mouse
// drag-to-scroll with inertia. Touch uses native swipe + scroll-snap.
export function useRail() {
  const trackRef = useRef(null);
  const [state, setState] = useState({ canPrev: false, canNext: false, progress: 0, page: 0, pages: 1 });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const progress = max > EDGE ? el.scrollLeft / max : 0;
    const pages = max > EDGE ? Math.ceil(el.scrollWidth / el.clientWidth) : 1;
    const next = {
      canPrev: el.scrollLeft > EDGE,
      canNext: el.scrollLeft < max - EDGE,
      progress,
      pages,
      page: Math.round(progress * (pages - 1)),
    };
    setState((prev) =>
      prev.canPrev === next.canPrev &&
      prev.canNext === next.canNext &&
      prev.pages === next.pages &&
      prev.page === next.page &&
      Math.abs(prev.progress - next.progress) < 0.002
        ? prev
        : next,
    );
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, [measure]);

  const behavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  const scrollPage = useCallback((direction) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: behavior() });
  }, []);
  const scrollPrev = useCallback(() => scrollPage(-1), [scrollPage]);
  const scrollNext = useCallback(() => scrollPage(1), [scrollPage]);

  // Jump to a 0–1 position (used by the scrubber and dots)
  const scrollToProgress = useCallback((ratio, smooth = true) => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: Math.max(0, Math.min(1, ratio)) * max, behavior: smooth ? behavior() : 'auto' });
  }, []);

  // Mouse drag with inertia
  const onPointerDown = useCallback((event) => {
    const el = trackRef.current;
    if (!el || event.pointerType !== 'mouse' || event.button !== 0) return;

    const startX = event.clientX;
    const startLeft = el.scrollLeft;
    let lastX = startX;
    let velocity = 0;
    let dragging = false;

    const onMove = (e) => {
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) < DRAG_THRESHOLD) return;
      if (!dragging) {
        dragging = true;
        el.classList.add('is-dragging');
      }
      velocity = e.clientX - lastX;
      lastX = e.clientX;
      el.scrollLeft = startLeft - dx;
    };

    const release = () => el.classList.remove('is-dragging');

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (!dragging) return;

      // Swallow the click that follows a drag so cards don't open
      const block = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };
      el.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', block, { capture: true }), 0);

      if (prefersReducedMotion()) {
        release();
        return;
      }
      const glide = () => {
        velocity *= FRICTION;
        el.scrollLeft -= velocity;
        if (Math.abs(velocity) > 0.5) requestAnimationFrame(glide);
        else release();
      };
      requestAnimationFrame(glide);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  return { trackRef, ...state, scrollPrev, scrollNext, scrollToProgress, onPointerDown };
}
