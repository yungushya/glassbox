'use client';

import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { useCountUp } from '@/hooks/useCountUp';

interface ICountUpProps extends Omit<ComponentProps<'span'>, 'children'> {
  value: number;
  format: (value: number) => string;
}

export const CountUp = ({
  value,
  format,
  className,
  ...props
}: ICountUpProps) => {
  const { ref, text } = useCountUp({ value, format });

  return (
    <span
      ref={ref}
      className={cn('inline-grid font-body tabular-nums', className)}
      {...props}
    >
      <span
        data-count-value=''
        className='col-start-1 row-start-1 opacity-0'
      >
        {format(value)}
      </span>

      <span
        aria-hidden='true'
        data-count-live=''
        className='col-start-1 row-start-1'
      >
        {text}
      </span>
    </span>
  );
};
