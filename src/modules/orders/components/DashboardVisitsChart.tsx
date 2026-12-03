'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import { useIntl } from '@/contexts/intl';

import { DURATION_MS } from '@/constants/motion';

import { DASHBOARD_CHART_HEIGHT } from '../constants/dashboard';
import {
  CHART_AXIS_STROKE,
  CHART_GRID_STROKE,
  CHART_MARGIN,
  CHART_TICK
} from '../constants/dashboardChart';
import { formatCount } from '../lib/dashboardFormat';
import {
  ChartPatterns,
  ChartTooltipBox,
  useChartPrefix
} from './DashboardChartParts';

interface IVisitsPoint {
  label: string;
  range: string;
  visits: number;
}

interface IDashboardVisitsChartProps {
  rows: readonly IVisitsPoint[];
  title: string;
  description: string;
}

export const DashboardVisitsChart = ({
  rows,
  title,
  description
}: IDashboardVisitsChartProps) => {
  const { t } = useIntl();
  const prefix = useChartPrefix();

  return (
    <ResponsiveContainer
      width='100%'
      height={DASHBOARD_CHART_HEIGHT}
    >
      <AreaChart
        data={[...rows]}
        margin={CHART_MARGIN}
        title={title}
        desc={description}
      >
        <defs>
          <ChartPatterns prefix={prefix} />
        </defs>

        <CartesianGrid
          vertical={false}
          stroke={CHART_GRID_STROKE}
        />

        <XAxis
          dataKey='label'
          tick={CHART_TICK}
          tickLine={false}
          axisLine={{ stroke: CHART_AXIS_STROKE }}
          padding={{ left: 20, right: 20 }}
          interval='preserveStartEnd'
          minTickGap={12}
        />

        <YAxis
          width='auto'
          tick={CHART_TICK}
          tickLine={false}
          axisLine={false}
          tickFormatter={formatCount}
        />

        <Tooltip
          isAnimationActive={false}
          cursor={{ stroke: CHART_AXIS_STROKE }}
          content={({ active, payload }) => {
            const point = payload?.[0]?.payload as IVisitsPoint | undefined;

            if (!active || !point) return null;

            return (
              <ChartTooltipBox
                title={point.range}
                rows={[
                  {
                    label: t('orders.dashboard.metrics.visits'),
                    value: formatCount(point.visits)
                  }
                ]}
              />
            );
          }}
        />

        <Area
          type='monotone'
          dataKey='visits'
          stroke='var(--color-accent)'
          strokeWidth={2}
          fill={`url(#${prefix}-area)`}
          fillOpacity={1}
          dot={{
            r: 4,
            stroke: 'var(--color-accent)',
            strokeWidth: 2,
            fill: 'var(--color-raised)'
          }}
          activeDot={{
            r: 6,
            stroke: 'var(--color-accent)',
            strokeWidth: 2,
            fill: 'var(--color-raised)'
          }}
          animationDuration={DURATION_MS.slow}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
