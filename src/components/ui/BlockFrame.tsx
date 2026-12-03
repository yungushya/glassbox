import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

const blockFrameVariants = cva('', {
  variants: {
    status: {
      none: 'frame-block border-border',
      accepted: 'border-2 border-solid border-accepted',
      fixed: 'border-2 border-dashed border-fixed',
      rewritten: 'border-4 border-double border-rewritten'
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
