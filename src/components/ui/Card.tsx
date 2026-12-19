import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

type TCardProps = ComponentPropsWithoutRef<'article'>;

export const Card = ({ className, ...props }: TCardProps) => (
  <article
    className={cn(
      'grid content-start gap-3 rounded-md frame-card border-border bg-surface p-6 shadow-edge',
      className
    )}
    {...props}
  />
);
