'use client';

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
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
  getPatternId,
  useChartPrefix
} from '@/modules/orders/components/DashboardChartParts';
import { DASHBOARD_CHART_HEIGHT } from '@/modules/orders/constants/dashboard';
import {
  CHART_AXIS_STROKE,
  CHART_AXIS_WIDTH,
  CHART_BAR_SIZE,
  CHART_MARGIN,
  CHART_TICK_STRONG,
  CHART_Y_AXIS_WIDTH
} from '@/modules/orders/constants/dashboardChart';
import { useDashboardFormat } from '@/modules/orders/hooks/useDashboardFormat';
import { getAxisScale } from '@/modules/orders/lib/dashboardAxis';

interface ITopicsPoint {
  key: string;
  name: string;
  shortName: string;
  value: number;
}

interface IDashboardTopicsChartProps {
  rows: readonly ITopicsPoint[];
  title: string;
  description: string;
}

export const DashboardTopicsChart = ({
  rows,
  title,
  description
}: IDashboardTopicsChartProps) => {
  const { t } = useIntl();
  const { formatCount } = useDashboardFormat();
  const prefix = useChartPrefix();
  const scale = getAxisScale(Math.max(...rows.map((row) => row.value)));

  return (
    <div
      role='group'
      aria-label={`${title}. ${description}`}
    >
      <ResponsiveContainer
        width='100%'
        height={DASHBOARD_CHART_HEIGHT}
      >
        <BarChart
          data={[...rows]}
          layout='vertical'
          margin={CHART_MARGIN}
        >
          <defs>
            <ChartPatterns prefix={prefix} />
          </defs>

          <XAxis
            type='number'
            domain={[0, scale.max]}
            hide
          />

          <YAxis
            type='category'
            dataKey='shortName'
            width={CHART_Y_AXIS_WIDTH}
            tick={CHART_TICK_STRONG}
            tickLine={false}
            axisLine={{
              stroke: CHART_AXIS_STROKE,
              strokeWidth: CHART_AXIS_WIDTH
            }}
          />

          <Tooltip
            isAnimationActive={false}
            cursor={{ fill: 'var(--color-text)', fillOpacity: 0.08 }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as ITopicsPoint | undefined;

              if (!active || !point) return null;

              const index = rows.findIndex((row) => row.key === point.key);

              return (
                <ChartTooltipBox
                  title={point.name}
                  rows={[
                    {
                      index,
                      label: t('orders.dashboard.metrics.orders'),
                      value: formatCount(point.value)
                    }
                  ]}
                />
              );
            }}
          />

          <Bar
            dataKey='value'
            barSize={CHART_BAR_SIZE}
            stroke='var(--color-text)'
            strokeWidth={2}
            animationDuration={DURATION_MS.slow}
          >
            {rows.map((row, index) => (
              <Cell
                key={row.key}
                fill={`url(#${getPatternId(prefix, index)})`}
              />
            ))}

            <LabelList
              dataKey='value'
              position='right'
              fill='var(--color-text)'
              style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}
              formatter={(value) => formatCount(Number(value))}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
