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

export const RUNAWAY = {
  reach: 170,
  spring: 30,
  push: 9000,
  damping: 7,
  maxFlees: 4
} as const;

export const CIRCLE_BORDER = 2.4;

export const CIRCLES_MOTION = {
  rate: 2.4,
  reach: 1.2,
  maxPull: 0.05
} as const;

export const DECOR_CIRCLES = [
  {
    id: 'cobalt-giant',
    color: 'var(--palette-cobalt)',
    ring: false,
    x: 0.94,
    y: 0.12,
    size: 0.82,
    orbitX: 0.025,
    orbitY: 0.02,
    period: 41,
    phase: 0.4,
    pull: 0.4
  },
  {
    id: 'lime-ring',
    color: 'var(--palette-lime)',
    ring: true,
    x: 0.16,
    y: 1.02,
    size: 0.56,
    orbitX: 0.03,
    orbitY: 0.025,
    period: 53,
    phase: 2.1,
    pull: 0.55
  },
  {
    id: 'orange-large',
    color: 'var(--color-fixed)',
    ring: false,
    x: 0.04,
    y: 0.14,
    size: 0.3,
    orbitX: 0.02,
    orbitY: 0.03,
    period: 34,
    phase: 4.2,
    pull: 0.8
  },
  {
    id: 'white-medium',
    color: 'var(--palette-white)',
    ring: false,
    x: 0.8,
    y: 0.72,
    size: 0.19,
    orbitX: 0.03,
    orbitY: 0.02,
    period: 27,
    phase: 1.3,
    pull: 1
  },
  {
    id: 'white-ring',
    color: 'var(--palette-white)',
    ring: true,
    x: 0.5,
    y: 0.08,
    size: 0.14,
    orbitX: 0.025,
    orbitY: 0.035,
    period: 23,
    phase: 5.4,
    pull: 1.2
  },
  {
    id: 'lime-small',
    color: 'var(--palette-lime)',
    ring: false,
    x: 0.62,
    y: 0.93,
    size: 0.09,
    orbitX: 0.02,
    orbitY: 0.025,
    period: 19,
    phase: 3.3,
    pull: 1.4
  }
] as const;

export type TDecorCircle = (typeof DECOR_CIRCLES)[number];
