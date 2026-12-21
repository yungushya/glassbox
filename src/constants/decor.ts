export const DOT_GRID = {
  gap: 30,
  coarseGap: 42,
  force: 1,
  reach: 130,
  spring: 38,
  damping: 6.5,
  push: 2600,
  restColor: 'blue',
  restAlpha: 0.5,
  hotColor: 'blue',
  hotAlpha: 0.6
} as const;

export const NEAR_SCREEN_MARGIN = '240px 0px';

export const RUNAWAY_ESCAPES = 2;

export const RUNAWAY = {
  reach: 170,
  spring: 30,
  push: 9000,
  damping: 7,
  maxFlees: RUNAWAY_ESCAPES
} as const;

export const CIRCLE_BORDER = 2.4;

export const CIRCLES_MOTION = {
  rate: 2.4,
  reach: 1.2,
  maxPull: 0.05
} as const;

export const CIRCLES_KEEP_OUT_GAP = 20;

export const CIRCLES_WIDE_QUERY = '(min-width: 64rem)';

export const CIRCLE_PULSE = {
  peak: 0.07,
  duration: 0.5,
  count: 2
} as const;

export const CIRCLE_RING = {
  duration: 0.8,
  diameter: 240
} as const;

export const DECOR_CIRCLES = [
  {
    id: 'cobalt-giant',
    color: 'var(--palette-cobalt)',
    ring: false,
    wide: { x: 1.0, y: 0.38, size: 0.64 },
    narrow: { x: 0.9, y: 0.92, size: 0.5 },
    orbitX: 0.02,
    orbitY: 0.02,
    period: 41,
    phase: 0.4,
    pull: 0.4
  },
  {
    id: 'lime-ring',
    color: 'var(--palette-lime)',
    ring: true,
    wide: { x: 0.96, y: 1.0, size: 0.3 },
    narrow: { x: 0.06, y: 1.0, size: 0.3 },
    orbitX: 0.025,
    orbitY: 0.02,
    period: 53,
    phase: 2.1,
    pull: 0.55
  },
  {
    id: 'orange-large',
    color: 'var(--color-fixed)',
    ring: false,
    wide: { x: 0.5, y: 1.05, size: 0.2 },
    narrow: { x: 0.2, y: 0.8, size: 0.17 },
    orbitX: 0.02,
    orbitY: 0.02,
    period: 34,
    phase: 4.2,
    pull: 0.8
  },
  {
    id: 'white-medium',
    color: 'var(--palette-white)',
    ring: false,
    wide: { x: 0.84, y: 0.74, size: 0.17 },
    narrow: { x: 0.62, y: 0.7, size: 0.14 },
    orbitX: 0.025,
    orbitY: 0.02,
    period: 27,
    phase: 1.3,
    pull: 1
  },
  {
    id: 'white-ring',
    color: 'var(--palette-white)',
    ring: true,
    wide: { x: 0.8, y: 0.1, size: 0.12 },
    narrow: { x: 0.92, y: 0.02, size: 0.1 },
    orbitX: 0.02,
    orbitY: 0.03,
    period: 23,
    phase: 5.4,
    pull: 1.2
  },
  {
    id: 'lime-small',
    color: 'var(--palette-lime)',
    ring: false,
    wide: { x: 0.73, y: 0.9, size: 0.08 },
    narrow: { x: 0.5, y: 0.97, size: 0.07 },
    orbitX: 0.02,
    orbitY: 0.025,
    period: 19,
    phase: 3.3,
    pull: 1.4
  }
] as const;

export type TDecorCircle = (typeof DECOR_CIRCLES)[number];

export const TEXT_FX = {
  revealStep: 0.045,
  revealSpread: 0.6,
  revealAmount: 0.6,
  scrambleDuration: 650,
  scrambleMinFrame: 40
} as const;

export type TTextEffect = 'reveal' | 'scramble';

export const FINE_HOVER_QUERY = '(hover: hover) and (pointer: fine)';

export const ECHO = {
  count: 5,
  spreadEm: 0.11,
  stiffness: 70,
  maxSpeed: 900,
  pointerDecay: 6,
  idleMs: 120,
  scrollIdleMs: 180,
  rest: 0.5,
  restOffset: 0.2
} as const;

export const MARQUEE = {
  baseSeconds: 36,
  maxVelocity: 6000,
  velocityEase: 7,
  reverseAt: 150,
  directionEase: 5,
  gain: 0.5,
  skewGain: 0.004,
  maxSkew: 10,
  skewEase: 9,
  holdEase: 8
} as const;
