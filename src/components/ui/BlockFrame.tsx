import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

const blockFrameVariants = cva('frame-block', {
  variants: {
    status: {
      none: 'border-border',
      accepted: 'border-accepted',
      fixed: 'border-fixed',
      rewritten: 'border-rewritten'
    }
  },
  defaultVariants: {
    status: 'none'
  }
});

interface IBlockFrameProps
  extends ComponentProps<'div'>, VariantProps<typeof blockFrameVariants> {}

export const BlockFrame = ({
  status,
  className,
  ...props
}: IBlockFrameProps) => (
  <div
    className={cn(blockFrameVariants({ status }), className)}
    {...props}
  />
);
