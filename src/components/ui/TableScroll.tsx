import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface ITableScrollProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export const TableScroll = ({
  label,
  className,
  children
}: ITableScrollProps) => (
  <div
    role='region'
    tabIndex={0}
    aria-label={label}
    className={cn(
      'max-w-full min-w-0 overflow-x-auto rounded-md frame-control border-border-strong bg-raised',
      className
    )}
  >
    {children}
  </div>
);
