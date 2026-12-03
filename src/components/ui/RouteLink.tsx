import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

interface IRouteLinkProps extends ComponentPropsWithoutRef<'a'> {
  number: number;
}

export const RouteLink = ({
  number,
  className,
  children,
  ...props
}: IRouteLinkProps) => (
  <a
    className={cn(
      'inline-flex min-h-11 items-center gap-2 rounded-pill border-2 border-border-strong pr-4 pl-1.5 font-semibold text-text no-underline transition-colors duration-(--duration-fast) ease-base hover:border-accent',
      className
    )}
    {...props}
  >
    <span className='grid size-7 place-items-center rounded-full bg-inverse text-caption font-bold text-on-inverse tabular-nums'>
      {number}
    </span>

    {children}
  </a>
);
