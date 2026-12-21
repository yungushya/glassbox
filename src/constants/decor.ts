export const TEXTURE_PRESETS = {
  calm: {
    ripples: false,
    layerClass: 'opacity-70',
    gain: 0.42,
    speed: 0.4,
    cell: 6,
    coarseCell: 10
  },
  ripple: {
    ripples: true,
    layerClass: '',
    gain: 0.34,
    speed: 0.8,
    cell: 6,
    coarseCell: 10
  }
} as const;

export type TTexturePreset = keyof typeof TEXTURE_PRESETS;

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
