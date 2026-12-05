import type { TLocale } from '@/types/intl';

import { INTL_TAGS } from '@/constants/intl';

import {
  DASHBOARD_BUCKET_DAYS,
  DASHBOARD_CHANNELS
} from '@/modules/orders/constants/dashboard';
import { ORDER_TOPICS } from '@/modules/orders/constants/form';
import type {
  IDashboardBucket,
  IDashboardDay,
  IDashboardShare,
  IDashboardTotals,
  IDashboardView,
  TDashboardPeriod
} from '@/modules/orders/types/dashboard.types';

export const getPeriodDays = (
  days: readonly IDashboardDay[],
  period: TDashboardPeriod,
  back = 0
) => {
  const end = days.length - period * back;
  const start = end - period;

  if (start < 0) return [];

  return days.slice(start, end);
};

export const getTotals = (days: readonly IDashboardDay[]): IDashboardTotals => {
  const visits = days.reduce((sum, day) => sum + day.visits, 0);
  const orders = days.reduce((sum, day) => sum + day.orders, 0);
  const revenue = days.reduce((sum, day) => sum + day.revenue, 0);

  return {
    visits,
    orders,
    revenue,
    conversion: visits > 0 ? orders / visits : 0,
    averageCheck: orders > 0 ? Math.round(revenue / orders) : 0
  };
};

export const getDelta = (current: number, previous: number) =>
  previous > 0 ? (current - previous) / previous : null;

export const getBuckets = (
  days: readonly IDashboardDay[],
  size: number
): IDashboardBucket[] => {
  const buckets: IDashboardBucket[] = [];

  for (let index = 0; index < days.length; index += size) {
    const chunk = days.slice(index, index + size);
    const first = chunk[0];
    const last = chunk[chunk.length - 1];

    if (!first || !last) continue;

    buckets.push({
      start: first.date,
      end: last.date,
      visits: chunk.reduce((sum, day) => sum + day.visits, 0)
    });
  }

  return buckets;
};

const getShares = <TKey extends string>(
  keys: readonly TKey[],
  read: (key: TKey) => number
): IDashboardShare<TKey>[] => {
  const values = keys.map((key) => ({ key, value: read(key) }));
  const total = values.reduce((sum, item) => sum + item.value, 0);

  return values.map((item) => ({
    ...item,
    share: total > 0 ? item.value / total : 0
  }));
};

export const getDashboardView = (
  days: readonly IDashboardDay[],
  period: TDashboardPeriod
): IDashboardView => {
  const current = getPeriodDays(days, period);

  return {
    period,
    totals: getTotals(current),
    previous: getTotals(getPeriodDays(days, period, 1)),
    buckets: getBuckets(current, DASHBOARD_BUCKET_DAYS[period]),
    topics: getShares(ORDER_TOPICS, (key) =>
      current.reduce((sum, day) => sum + day.topics[key], 0)
    ),
    channels: getShares(DASHBOARD_CHANNELS, (key) =>
      current.reduce((sum, day) => sum + day.channels[key], 0)
    )
  };
};

const SHORT_DATE_EN = new Intl.DateTimeFormat(INTL_TAGS.en, {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC'
});

export const formatShortDate = (iso: string, locale: TLocale = 'ru') =>
  locale === 'en'
    ? SHORT_DATE_EN.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`))
    : `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
