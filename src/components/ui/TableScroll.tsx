import type { ReactNode } from 'react';

interface ITableScrollProps {
  label: string;
  children: ReactNode;
}

export const TableScroll = ({ label, children }: ITableScrollProps) => (
  <div
    role='region'
    tabIndex={0}
    aria-label={label}
    className='max-w-full min-w-0 overflow-x-auto rounded-sm border border-border bg-raised'
  >
    {children}
  </div>
);
