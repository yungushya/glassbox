import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

interface ICollapseProps extends ComponentProps<'div'> {
  isOpen: boolean;
  innerClassName?: string;
  contentClassName?: string;
}

export const Collapse = ({
  isOpen,
  className,
  innerClassName,
  contentClassName,
  children,
  ...props
}: ICollapseProps) => (
  <div
    inert={!isOpen}
    data-collapse={isOpen ? 'open' : 'closed'}
    className={cn(
      'grid transition-[grid-template-rows,opacity,visibility] duration-(--duration-base) ease-base',
      isOpen
        ? '[visibility:inherit] grid-rows-[1fr] opacity-100'
        : 'invisible grid-rows-[0fr] opacity-0',
      className
    )}
    {...props}
  >
    <div className={cn('min-h-0 overflow-hidden', innerClassName)}>
      {contentClassName ? (
        <div className={contentClassName}>{children}</div>
      ) : (
        children
      )}
    </div>
  </div>
);
