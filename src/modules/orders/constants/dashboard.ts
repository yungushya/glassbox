import type { TMessagePath } from '@/types/intl';

export const DASHBOARD_PERIODS = [7, 30, 90] as const;

export const DASHBOARD_DEFAULT_PERIOD = 30;

export const DASHBOARD_CHANNELS = [
  'search',
  'direct',
  'social',
  'mail'
] as const;

export const DASHBOARD_BUCKET_DAYS = {
  7: 1,
  30: 5,
  90: 10
} as const;

export const DASHBOARD_CHART_HEIGHT = 288;

export const DASHBOARD_BRIEF_POINTS = [
  'orders.dashboard.brief.done.period',
  'orders.dashboard.brief.done.charts',
  'orders.dashboard.brief.done.data',
  'orders.dashboard.brief.done.keyboard'
] as const satisfies readonly TMessagePath[];
