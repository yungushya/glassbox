import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import type { TDeltaTrend } from '@/modules/orders/lib/dashboardFormat';
import type { TDashboardMetricKey } from '@/modules/orders/types/dashboard.types';

import { CountUp, Typography } from '@/components/ui';

interface IDashboardMetric {
  key: TDashboardMetricKey;
  value: number;
  format: (value: number) => string;
  trend: TDeltaTrend;
  deltaText: string;
}

interface IDashboardMetricsProps {
  metrics: readonly IDashboardMetric[];
}

const TREND_ICONS = {
  up: ArrowUp,
  down: ArrowDown,
  flat: Minus,
  none: Minus
} as const satisfies Record<TDeltaTrend, unknown>;

export const DashboardMetrics = ({ metrics }: IDashboardMetricsProps) => {
  const { t } = useIntl();

  return (
    <dl
      aria-label={t('orders.dashboard.metricsLabel')}
      data-testid='dashboard-metrics'
      className='m-0 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] overflow-hidden rounded-md border border-border bg-surface shadow-edge'
    >
      {metrics.map((metric) => {
        const Icon = TREND_ICONS[metric.trend];

        return (
          <div
            key={metric.key}
            data-metric={metric.key}
            className='-mt-px -ml-px grid content-start gap-1 border-t border-l border-border p-4'
          >
            <Typography
              as='dt'
              variant='caption'
            >
              {t(`orders.dashboard.metrics.${metric.key}`)}
            </Typography>

            <Typography
              as='dd'
              variant='h3'
              tone='text'
            >
              <CountUp
                value={metric.value}
                format={metric.format}
              />
            </Typography>

            <Typography
              as='dd'
              variant='caption'
              className='flex items-start gap-1'
            >
              <Icon
                aria-hidden='true'
                className='mt-0.5 size-4 shrink-0'
              />

              {metric.deltaText}
            </Typography>
          </div>
        );
      })}
    </dl>
  );
};
