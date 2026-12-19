import type {
  DASHBOARD_CHANNELS,
  DASHBOARD_PERIODS
} from '@/modules/orders/constants/dashboard';
import type { TOrderTopic } from '@/modules/orders/types/order.types';

export type TDashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

export type TDashboardChannel = (typeof DASHBOARD_CHANNELS)[number];

export type TDashboardMetricKey =
  'visits' | 'orders' | 'revenue' | 'conversion' | 'averageCheck';

export interface IDashboardDay {
  date: string;
  visits: number;
  orders: number;
  revenue: number;
  channels: Record<TDashboardChannel, number>;
  topics: Record<TOrderTopic, number>;
}

export interface IDashboardTotals {
  visits: number;
  orders: number;
  revenue: number;
  conversion: number;
  averageCheck: number;
}

export interface IDashboardBucket {
  start: string;
  end: string;
  visits: number;
}

export interface IDashboardShare<TKey extends string> {
  key: TKey;
  value: number;
  share: number;
}

export interface IDashboardView {
  period: TDashboardPeriod;
  totals: IDashboardTotals;
  previous: IDashboardTotals;
  buckets: readonly IDashboardBucket[];
  topics: readonly IDashboardShare<TOrderTopic>[];
  channels: readonly IDashboardShare<TDashboardChannel>[];
}
