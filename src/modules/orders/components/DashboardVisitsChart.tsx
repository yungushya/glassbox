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

import {
  ChartPatterns,
  ChartTooltipBox,
  useChartPrefix
} from '@/modules/orders/components/DashboardChartParts';
import { DASHBOARD_CHART_HEIGHT } from '@/modules/orders/constants/dashboard';
import {
  CHART_ACTIVE_DOT,
  CHART_AXIS_STROKE,
  CHART_AXIS_WIDTH,
  CHART_DOT,
  CHART_GRID_STROKE,
  CHART_MARGIN,
  CHART_TICK,
  CHART_X_PADDING
} from '@/modules/orders/constants/dashboardChart';
import { useDashboardFormat } from '@/modules/orders/hooks/useDashboardFormat';
import { getAxisScale } from '@/modules/orders/lib/dashboardAxis';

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
  const { formatCount } = useDashboardFormat();
  const prefix = useChartPrefix();
  const scale = getAxisScale(Math.max(...rows.map((row) => row.visits)));

  return (
    <div
      role='group'
      aria-label={`${title}. ${description}`}
    >
      <ResponsiveContainer
        width='100%'
        height={DASHBOARD_CHART_HEIGHT}
      >
        <AreaChart
          data={[...rows]}
          margin={CHART_MARGIN}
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
            axisLine={{
              stroke: CHART_AXIS_STROKE,
              strokeWidth: CHART_AXIS_WIDTH
            }}
            padding={CHART_X_PADDING}
            interval='preserveStartEnd'
            minTickGap={12}
          />

          <YAxis
            width='auto'
            domain={[0, scale.max]}
            ticks={scale.ticks}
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
            stroke='var(--color-text)'
            strokeWidth={2.5}
            fill={`url(#${prefix}-area)`}
            fillOpacity={1}
            dot={CHART_DOT}
            activeDot={CHART_ACTIVE_DOT}
            animationDuration={DURATION_MS.slow}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
