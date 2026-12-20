import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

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

const TILE_TONES = [
  'bg-accent-fill text-on-accent-fill',
  'bg-raised text-text',
  'bg-accent text-raised',
  'bg-surface text-text',
  'bg-accent-fill text-on-accent-fill'
] as const;

const TILE_SPANS = [
  'md:col-span-2 xl:col-span-1',
  'md:col-span-2 xl:col-span-1',
  'md:col-span-2 xl:col-span-1',
  'md:col-span-3 xl:col-span-1',
  'max-md:col-span-2 md:col-span-3 xl:col-span-1'
] as const;

export const DashboardMetrics = ({ metrics }: IDashboardMetricsProps) => {
  const { t } = useIntl();

  return (
    <ul
      aria-label={t('orders.dashboard.metricsLabel')}
      data-testid='dashboard-metrics'
      className='m-0 grid list-none grid-cols-2 gap-3 sm:gap-4 md:grid-cols-6 xl:grid-cols-5'
    >
      {metrics.map((metric, index) => {
        const Icon = TREND_ICONS[metric.trend];

        return (
          <li
            key={metric.key}
            data-metric={metric.key}
            className={cn('group min-w-0', TILE_SPANS[index])}
          >
            <div
              className={cn(
                'grid h-full min-h-36 content-between gap-6 rounded-md frame-control border-border-strong p-4 transition-pop group-hover:-translate-y-1.5 group-hover:-rotate-1 sm:min-h-44 sm:p-5',
                TILE_TONES[index]
              )}
            >
              <Typography
                as='p'
                variant='label'
                className='text-current'
              >
                {t(`orders.dashboard.metrics.${metric.key}`)}
              </Typography>

              <div className='grid gap-2'>
                <Typography
                  as='p'
                  variant='h3'
                  className='[font-weight:800] tabular-nums'
                >
                  <CountUp
                    value={metric.value}
                    format={metric.format}
                  />
                </Typography>

                <Typography
                  as='p'
                  variant='caption'
                  className='flex items-start gap-1 text-current'
                >
                  <Icon
                    aria-hidden='true'
                    className='mt-0.5 size-4 shrink-0'
                  />

                  {metric.deltaText}
                </Typography>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
