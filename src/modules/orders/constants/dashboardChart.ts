export const CHART_SERIES = [
  { color: 'var(--color-accent)', pattern: 'solid' },
  { color: 'var(--color-rewritten)', pattern: 'lines' },
  { color: 'var(--color-fixed)', pattern: 'dots' },
  { color: 'var(--color-accepted)', pattern: 'grid' }
] as const;

export const CHART_TICK = {
  fill: 'var(--color-muted)',
  style: { fontSize: 'var(--text-caption)' }
} as const;

export const CHART_TICK_STRONG = {
  fill: 'var(--color-text)',
  style: { fontSize: 'var(--text-caption)' }
} as const;

export const CHART_GRID_STROKE = 'var(--color-border)';

export const CHART_AXIS_STROKE = 'var(--color-border-strong)';

export const CHART_MARGIN = { top: 16, right: 16, left: 0, bottom: 0 } as const;
