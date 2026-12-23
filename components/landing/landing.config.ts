export const LANDING_CONFIG = {
  clock: {
    locale: 'en-IN', // Format the clock for Indian English.
    timeZone: 'Asia/Kolkata', // Keep the displayed time aligned with Pune.
    intervalMs: 1000, // Refresh the visible clock once per second.
  },
  grain: {
    opacity: 0.06, // Keep grain subtle enough to preserve text clarity.
  },
  smoothScroll: {
    lerp: 0.08, // Keep wheel scrolling smooth without feeling detached.
    restoreLagThresholdMs: 500, // Restore GSAP's default lag-smoothing threshold after unmount.
    restoreLagAdjustedFps: 33, // Restore GSAP's default adjusted frame rate after unmount.
  },
  motion: {
    mobileBreakpointPx: 700, // Keep parallax motion off small layouts.
    wordStaggerSeconds: 0.025, // Reveal statement words in a restrained sequence.
    parallaxMaxPercent: 10, // Limit parallax travel to less than the 15% maximum.
    showcaseRevealOffsetPx: 28, // Keep product-card entrances subtle.
    showcaseRevealDurationSeconds: 0.7, // Avoid a long delay before the cards are usable.
    showcaseRevealStaggerSeconds: 0.11, // Give each product card a brief moment of focus.
  },
} as const;
