import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

type TInputProps = ComponentPropsWithoutRef<'input'>;

export const Input = ({ className, ...props }: TInputProps) => (
  <input
    className={cn(
      'min-h-11 rounded-sm border border-border-strong bg-raised px-3 text-text placeholder:text-muted aria-invalid:border-error',
      className
    )}
    {...props}
  />
);
