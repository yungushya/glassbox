import { useState } from 'react';

import { useIntl } from '@/contexts/intl';

import { readLocaleState } from '@/lib/localeSwitch';

import { useLocaleState } from '@/hooks/useLocaleState';

import type { TLocale } from '@/types/intl';

import { DASHBOARD_DAYS } from '@/data/dashboard';

import { DASHBOARD_DEFAULT_PERIOD } from '@/modules/orders/constants/dashboard';
import { useDashboardFormat } from '@/modules/orders/hooks/useDashboardFormat';
import {
  formatShortDate,
  getDashboardView,
  getDelta
} from '@/modules/orders/lib/dashboard';
import { getDeltaTrend } from '@/modules/orders/lib/dashboardFormat';
import type {
  TDashboardMetricKey,
  TDashboardPeriod
} from '@/modules/orders/types/dashboard.types';

const PERIOD_STATE_KEY = 'order-dashboard-period';

const getRangeLabel = (start: string, end: string, locale: TLocale) =>
  start === end
    ? formatShortDate(start, locale)
    : `${formatShortDate(start, locale)} - ${formatShortDate(end, locale)}`;

export const useOrderDashboard = () => {
  const { t, locale } = useIntl();
  const {
    formatConversion,
    formatCount,
    formatDeltaSize,
    formatRevenue,
    formatShare
  } = useDashboardFormat();
  const [period, setPeriod] = useState<TDashboardPeriod>(
    () =>
      readLocaleState<TDashboardPeriod>(PERIOD_STATE_KEY) ??
      DASHBOARD_DEFAULT_PERIOD
  );

  useLocaleState(PERIOD_STATE_KEY, period);

  const view = getDashboardView(DASHBOARD_DAYS, period);
  const { totals, previous } = view;

  const rawMetrics: {
    key: TDashboardMetricKey;
    value: number;
    format: (value: number) => string;
    delta: number | null;
  }[] = [
    {
      key: 'visits',
      value: totals.visits,
      format: (value: number) => formatCount(Math.round(value)),
      delta: getDelta(totals.visits, previous.visits)
    },
    {
      key: 'orders',
      value: totals.orders,
      format: (value: number) => formatCount(Math.round(value)),
      delta: getDelta(totals.orders, previous.orders)
    },
    {
      key: 'revenue',
      value: totals.revenue,
      format: (value: number) => formatRevenue(Math.round(value)),
      delta: getDelta(totals.revenue, previous.revenue)
    },
    {
      key: 'conversion',
      value: totals.conversion,
      format: formatConversion,
      delta: getDelta(totals.conversion, previous.conversion)
    },
    {
      key: 'averageCheck',
      value: totals.averageCheck,
      format: (value: number) => formatRevenue(Math.round(value)),
      delta: getDelta(totals.averageCheck, previous.averageCheck)
    }
  ];

  const metrics = rawMetrics.map((metric) => {
    const trend = getDeltaTrend(metric.delta);

    return {
      key: metric.key,
      value: metric.value,
      format: metric.format,
      trend,
      deltaText:
        trend === 'up' || trend === 'down'
          ? t(`orders.dashboard.delta.${trend}`, {
              value: formatDeltaSize(metric.delta ?? 0),
              days: period
            })
          : t(`orders.dashboard.delta.${trend}`, { days: period })
    };
  });

  const bucketRows = view.buckets.map((bucket) => ({
    label: formatShortDate(bucket.start, locale),
    range: getRangeLabel(bucket.start, bucket.end, locale),
    visits: bucket.visits
  }));

  const peak = bucketRows.reduce((best, row) =>
    row.visits > best.visits ? row : best
  );
  const low = bucketRows.reduce((best, row) =>
    row.visits < best.visits ? row : best
  );
  const topTopic = view.topics.reduce((best, item) =>
    item.value > best.value ? item : best
  );
  const topChannel = view.channels.reduce((best, item) =>
    item.value > best.value ? item : best
  );

  const topics = view.topics.map((item) => ({
    ...item,
    name: t(`orders.form.topics.${item.key}`),
    shortName: t(`orders.dashboard.topicsShort.${item.key}`)
  }));

  const channels = view.channels.map((item) => ({
    ...item,
    name: t(`orders.dashboard.channels.${item.key}`)
  }));

  return {
    period,
    onPeriodChange: setPeriod,
    status: t('orders.dashboard.period.status', {
      days: period,
      visits: formatCount(totals.visits),
      orders: formatCount(totals.orders)
    }),
    metrics,
    visits: {
      rows: bucketRows,
      description: t('orders.dashboard.charts.visits.desc', {
        total: formatCount(totals.visits),
        peak: formatCount(peak.visits),
        peakLabel: peak.range,
        low: formatCount(low.visits),
        lowLabel: low.range
      })
    },
    topics: {
      rows: topics,
      description: t('orders.dashboard.charts.topics.desc', {
        total: formatCount(totals.orders),
        top: t(`orders.form.topics.${topTopic.key}`),
        value: formatCount(topTopic.value)
      })
    },
    channels: {
      rows: channels,
      total: totals.visits,
      description: t('orders.dashboard.charts.channels.desc', {
        total: formatCount(totals.visits),
        top: t(`orders.dashboard.channels.${topChannel.key}`),
        share: formatShare(topChannel.share)
      })
    }
  };
};
