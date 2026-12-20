import type { ComponentProps, ElementType, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { DURATION_MS } from '@/constants/motion';

import { Typography } from '@/components/ui/Typography';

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
    data-pending={isPending ? '' : undefined}
    className={cn(
      'group/annotation grid content-start gap-3 rounded-md frame-control border-border-strong bg-raised p-6 shadow-annotation data-pending:animate-none motion-safe:animate-enter md:motion-safe:animate-enter-x',
      className
    )}
    {...props}
  />
);

interface IAnnotationRowProps extends Omit<ComponentProps<'div'>, 'children'> {
  term: ReactNode;
  action?: ReactNode;
  index?: number;
  children: ReactNode;
}

export const AnnotationRow = ({
  term,
  action,
  index = 0,
  className,
  style,
  children,
  ...props
}: IAnnotationRowProps) => (
  <div
    style={{ animationDelay: `${index * DURATION_MS.step}ms`, ...style }}
    className={cn(
      'border-t border-border py-3 group-data-pending/annotation:animate-none first:border-t-0 motion-safe:animate-row',
      className
    )}
    {...props}
  >
    <Typography
      as='dt'
      variant='caption'
      className='flex items-center justify-between gap-2'
    >
      <span>{term}</span>

      {action}
    </Typography>

    <Typography
      as='dd'
      variant='caption'
      tone='text'
      className='mt-1'
    >
      {children}
    </Typography>
  </div>
);
