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

const TILE_SPANS = [
  'md:col-span-2 xl:col-span-1',
  'md:col-span-2 xl:col-span-1',
  'md:col-span-2 xl:col-span-1',
  'md:col-span-3 xl:col-span-1',
  'sm:max-md:col-span-2 md:col-span-3 xl:col-span-1'
] as const;

const TILE_TONES = [
  'border-tag-ink bg-tag-lime text-on-tag-lime',
  'border-border-strong bg-tag-ink text-on-tag-ink',
  'border-tag-ink bg-(--palette-white) text-tag-ink',
  'border-tag-ink bg-tag-cobalt text-on-tag-cobalt',
  'border-tag-ink bg-fixed text-on-status'
] as const;

export const DashboardMetrics = ({ metrics }: IDashboardMetricsProps) => {
  const { t } = useIntl();

  return (
    <ul
      aria-label={t('orders.dashboard.metricsLabel')}
      data-testid='dashboard-metrics'
      className='m-0 grid list-none grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-6 xl:grid-cols-5'
    >
      {metrics.map((metric, index) => {
        const Icon = TREND_ICONS[metric.trend];

        return (
          <li
            key={metric.key}
            data-metric={metric.key}
            className={cn('group @container min-w-0', TILE_SPANS[index])}
          >
            <div
              className={cn(
                'grid h-full min-h-36 content-between gap-6 rounded-lg frame-control p-4 transition-[translate,rotate] duration-(--duration-slow) ease-spring motion-safe:group-hover:translate-y-(--tile-lift) motion-safe:group-hover:rotate-(--tile-tilt) sm:min-h-44 sm:p-5',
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
                  variant='metric'
                >
                  <CountUp
                    value={metric.value}
                    format={metric.format}
                  />
                </Typography>

                <Typography
                  as='p'
                  variant='caption'
                  className='flex items-start gap-1 text-balance text-current'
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
