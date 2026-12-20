'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { useIntl } from '@/contexts/intl';

import { DURATION_MS } from '@/constants/motion';

import {
  ChartPatterns,
  ChartSwatch,
  ChartTooltipBox,
  getPatternId,
  useChartPrefix
} from '@/modules/orders/components/DashboardChartParts';
import { DASHBOARD_CHART_HEIGHT } from '@/modules/orders/constants/dashboard';
import { useDashboardFormat } from '@/modules/orders/hooks/useDashboardFormat';

import { Typography } from '@/components/ui';

interface IChannelsPoint {
  key: string;
  name: string;
  value: number;
  share: number;
}

interface IDashboardChannelsChartProps {
  rows: readonly IChannelsPoint[];
  total: number;
  title: string;
  description: string;
}

export const DashboardChannelsChart = ({
  rows,
  total,
  title,
  description
}: IDashboardChannelsChartProps) => {
  const { t } = useIntl();
  const { formatCount, formatShare } = useDashboardFormat();
  const prefix = useChartPrefix();

  return (
    <div className='grid items-center gap-4 sm:grid-cols-2'>
      <div
        role='group'
        aria-label={`${title}. ${description}`}
        className='relative'
      >
        <ResponsiveContainer
          width='100%'
          height={DASHBOARD_CHART_HEIGHT}
        >
          <PieChart>
            <defs>
              <ChartPatterns prefix={prefix} />
            </defs>

            <Tooltip
              isAnimationActive={false}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as
                  IChannelsPoint | undefined;

                if (!active || !point) return null;

                const index = rows.findIndex((row) => row.key === point.key);

                return (
                  <ChartTooltipBox
                    title={point.name}
                    rows={[
                      {
                        index,
                        label: t('orders.dashboard.metrics.visits'),
                        value: `${formatCount(point.value)} (${formatShare(point.share)})`
                      }
                    ]}
                  />
                );
              }}
            />

            <Pie
              data={[...rows]}
              dataKey='value'
              nameKey='name'
              innerRadius='58%'
              outerRadius='92%'
              paddingAngle={3}
              stroke='var(--color-text)'
              strokeWidth={2.5}
              animationDuration={DURATION_MS.slow}
            >
              {rows.map((row, index) => (
                <Cell
                  key={row.key}
                  fill={`url(#${getPatternId(prefix, index)})`}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div
          data-xray-ignore
          className='pointer-events-none absolute inset-0 grid place-content-center justify-items-center'
        >
          <Typography
            as='span'
            variant='h3'
            tone='text'
          >
            {formatCount(total)}
          </Typography>

          <Typography variant='caption'>
            {t('orders.dashboard.charts.channels.total')}
          </Typography>
        </div>
      </div>

      <ul
        aria-label={t('orders.dashboard.charts.legendLabel')}
        className='m-0 grid list-none gap-3 p-0'
      >
        {rows.map((row, index) => (
          <li
            key={row.key}
            className='flex w-fit items-center gap-3 rounded-pill frame-control border-border-strong px-3 py-1'
          >
            <ChartSwatch index={index} />

            <Typography
              as='span'
              variant='caption'
              tone='text'
            >
              {`${row.name}: ${formatCount(row.value)} (${formatShare(row.share)})`}
            </Typography>
          </li>
        ))}
      </ul>
    </div>
  );
};
