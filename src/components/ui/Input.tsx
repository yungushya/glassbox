import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { fieldControlClassName } from '@/components/ui/fieldControl';

type TInputProps = ComponentPropsWithoutRef<'input'>;

export const Input = ({ className, ...props }: TInputProps) => (
  <input
    className={cn(fieldControlClassName, 'h-15', className)}
    {...props}
  />
);
