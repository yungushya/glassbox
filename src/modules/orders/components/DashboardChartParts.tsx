import { useId } from 'react';

import { cn } from '@/lib/cn';

import { CHART_SERIES } from '@/modules/orders/constants/dashboardChart';

import { Typography } from '@/components/ui';

export const getPatternId = (prefix: string, index: number) =>
  `${prefix}-${index}`;

export const useChartPrefix = () => `chart-${useId().replace(/:/g, '')}`;

interface IChartPatternsProps {
  prefix: string;
}

export const ChartPatterns = ({ prefix }: IChartPatternsProps) => (
  <>
    {CHART_SERIES.map((series, index) => (
      <pattern
        key={series.pattern}
        id={getPatternId(prefix, index)}
        width='8'
        height='8'
        patternUnits='userSpaceOnUse'
      >
        <rect
          width='8'
          height='8'
          fill={series.color}
        />

        {series.pattern === 'lines' ? (
          <path
            d='M-2 2 L2 -2 M0 8 L8 0 M6 10 L10 6'
            stroke='var(--color-on-status)'
            strokeWidth='1.5'
          />
        ) : null}

        {series.pattern === 'dots' ? (
          <>
            <circle
              cx='2'
              cy='2'
              r='1.2'
              fill='var(--color-on-status)'
            />

            <circle
              cx='6'
              cy='6'
              r='1.2'
              fill='var(--color-on-status)'
            />
          </>
        ) : null}

        {series.pattern === 'grid' ? (
          <path
            d='M4 0 V8 M0 4 H8'
            stroke='var(--color-on-status)'
            strokeWidth='1.2'
          />
        ) : null}
      </pattern>
    ))}

    <pattern
      id={`${prefix}-area`}
      width='8'
      height='8'
      patternUnits='userSpaceOnUse'
    >
      <rect
        width='8'
        height='8'
        fill='var(--palette-lime)'
      />

      <path
        d='M-2 2 L2 -2 M0 8 L8 0 M6 10 L10 6'
        stroke='var(--color-text)'
        strokeWidth='1.5'
      />
    </pattern>
  </>
);

interface IChartSwatchProps {
  index: number;
}

export const ChartSwatch = ({ index }: IChartSwatchProps) => {
  const prefix = useChartPrefix();

  return (
    <svg
      aria-hidden='true'
      width='20'
      height='20'
      className='shrink-0 rounded-full border-2 border-text'
    >
      <defs>
        <ChartPatterns prefix={prefix} />
      </defs>

      <rect
        width='20'
        height='20'
        fill={`url(#${getPatternId(prefix, index)})`}
      />
    </svg>
  );
};

interface IChartTooltipRow {
  index?: number;
  label: string;
  value: string;
}

interface IChartTooltipBoxProps {
  title: string;
  rows: readonly IChartTooltipRow[];
  className?: string;
}

export const ChartTooltipBox = ({
  title,
  rows,
  className
}: IChartTooltipBoxProps) => (
  <div
    className={cn(
      'grid gap-1 rounded-sm frame-control border-border-strong bg-raised px-3 py-2 shadow-hard',
      className
    )}
  >
    <Typography
      variant='caption'
      weight='bold'
      tone='text'
    >
      {title}
    </Typography>

    {rows.map((row) => (
      <div
        key={row.label}
        className='flex items-center gap-2'
      >
        {row.index === undefined ? null : <ChartSwatch index={row.index} />}

        <Typography
          as='span'
          variant='caption'
          tone='text'
        >
          {`${row.label}: ${row.value}`}
        </Typography>
      </div>
    ))}
  </div>
);
