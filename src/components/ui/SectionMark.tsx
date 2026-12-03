import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

interface ISectionMarkProps extends ComponentPropsWithoutRef<'p'> {
  isActive?: boolean;
}

export const SectionMark = ({
  isActive = false,
  className,
  children,
  ...props
}: ISectionMarkProps) => (
  <p
    aria-hidden='true'
    data-active={isActive}
    className={cn(
      'm-0 grid size-(--mark-size) place-items-center rounded-full border-[0.3125rem] border-text bg-raised text-(length:--text-caption) leading-none font-extrabold text-text tabular-nums transition-colors duration-(--duration-base) ease-base data-[active=true]:border-inverse data-[active=true]:bg-inverse data-[active=true]:text-on-inverse',
      className
    )}
    {...props}
  >
    {children}
  </p>
);
