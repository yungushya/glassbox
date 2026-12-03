import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

export const TextLink = ({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'a'>) => (
  <a
    rel='noopener noreferrer'
    target='_blank'
    className={cn(
      'inline-flex min-h-11 items-center font-semibold text-accent-text underline underline-offset-4',
      className
    )}
    {...props}
  >
    {children}
  </a>
);
