import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

const blockFrameVariants = cva('', {
  variants: {
    status: {
      none: 'border-2 border-solid border-border-strong',
      accepted: 'border-3 border-solid border-accepted',
      fixed: 'border-3 border-dashed border-fixed',
      rewritten: 'border-6 border-double border-rewritten'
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
