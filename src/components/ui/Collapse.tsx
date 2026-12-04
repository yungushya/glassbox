import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

interface ICollapseProps extends ComponentPropsWithoutRef<'div'> {
  isOpen: boolean;
  innerClassName?: string;
}

export const Collapse = ({
  isOpen,
  className,
  innerClassName,
  children,
  ...props
}: ICollapseProps) => (
  <div
    inert={!isOpen}
    data-collapse={isOpen ? 'open' : 'closed'}
    className={cn(
      'grid transition-[grid-template-rows,visibility] duration-(--duration-base) ease-base',
      isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
      className
    )}
    {...props}
  >
    <div className={cn('min-h-0 overflow-hidden', innerClassName)}>
      {children}
    </div>
  </div>
);
