import type { ComponentProps, ElementType } from 'react';

import { cn } from '@/lib/cn';

interface IAnnotationCardProps extends ComponentProps<'aside'> {
  as?: ElementType;
  isPending?: boolean;
}

export const AnnotationCard = ({
  as: Tag = 'aside',
  isPending = false,
  className,
  ...props
}: IAnnotationCardProps) => (
  <Tag
    data-surface='paper'
    data-pending={isPending ? '' : undefined}
    className={cn(
      'group/annotation grid content-start gap-3 rounded-lg frame-control border-border-strong bg-raised p-6 text-text shadow-annotation data-pending:animate-none motion-safe:animate-enter md:motion-safe:animate-enter-x',
      className
    )}
    {...props}
  />
);
