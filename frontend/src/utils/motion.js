export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// One-off check, for event handlers (use the hook inside components).
export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
