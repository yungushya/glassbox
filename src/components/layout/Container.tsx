import type { ComponentProps, ElementType } from 'react';

import { cn } from '@/lib/cn';

type TContainerProps<T extends ElementType> = {
  as?: T;
  innerClassName?: string;
} & Omit<ComponentProps<T>, 'as'>;

export const Container = <T extends ElementType = 'div'>({
  as,
  className,
  innerClassName,
  children,
  ...props
}: TContainerProps<T>) => {
  const Component: ElementType = as ?? 'div';

  return (
    <Component
      className={cn('w-full px-(--gutter)', className)}
      {...props}
    >
      <div className={cn('mx-auto w-full max-w-(--container)', innerClassName)}>
        {children}
      </div>
    </Component>
  );
};
