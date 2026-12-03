export const DURATION_MS = {
  press: 90,
  fast: 120,
  base: 240,
  slow: 360,
  reveal: 560,
  scan: 1400,
  step: 90
} as const;

export const EASE = {
  base: [0.3, 0, 0.1, 1],
  hard: [0.6, 0, 0.1, 1],
  reveal: [0.2, 0, 0, 1]
} as const;

export const REVEAL_SHIFT_PX = 16;
