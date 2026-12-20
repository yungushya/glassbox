import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

const cardVariants = cva(
  'grid content-start gap-3 frame-control border-border-strong p-6',
  {
    variants: {
      tone: {
        surface: 'rounded-md bg-surface shadow-hard',
        paper:
          'rounded-lg bg-raised text-text shadow-annotation-sm sm:shadow-annotation'
      }
    },
    defaultVariants: {
      tone: 'surface'
    }
  }
);

interface ICardProps
  extends
    ComponentPropsWithoutRef<'article'>,
    VariantProps<typeof cardVariants> {}

export const Card = ({ tone, className, ...props }: ICardProps) => (
  <article
    data-surface={tone === 'paper' ? 'paper' : undefined}
    className={cn(cardVariants({ tone }), className)}
    {...props}
  />
);
