export const CHART_SERIES = [
  { color: 'var(--color-accent)', pattern: 'solid' },
  { color: 'var(--color-rewritten)', pattern: 'lines' },
  { color: 'var(--color-fixed)', pattern: 'dots' },
  { color: 'var(--color-accepted)', pattern: 'grid' }
] as const;

export const CHART_TICK = {
  fill: 'var(--color-text)',
  style: { fontSize: 'var(--text-caption)', fontWeight: 600 }
} as const;

export const CHART_TICK_STRONG = {
  fill: 'var(--color-text)',
  style: { fontSize: 'var(--text-caption)' }
} as const;

export const CHART_GRID_STROKE = 'var(--color-border)';

export const CHART_AXIS_STROKE = 'var(--color-border-strong)';

export const CHART_AXIS_WIDTH = 2;

export const CHART_MARGIN = { top: 16, right: 16, left: 0, bottom: 0 } as const;

export const CHART_Y_AXIS_WIDTH = 104;

export const CHART_BAR_SIZE = 32;

export const CHART_X_PADDING = { left: 20, right: 20 } as const;

export const CHART_DOT = {
  r: 4,
  stroke: 'var(--color-accent)',
  strokeWidth: 2,
  fill: 'var(--color-raised)'
} as const;

export const CHART_ACTIVE_DOT = { ...CHART_DOT, r: 6 } as const;
