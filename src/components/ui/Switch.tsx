import * as SwitchPrimitive from '@radix-ui/react-switch';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from './Typography';

interface ISwitchProps extends ComponentPropsWithoutRef<
  typeof SwitchPrimitive.Root
> {
  label: ReactNode;
}

export const Switch = ({ label, className, ...props }: ISwitchProps) => (
  <label
    className={cn(
      'inline-flex min-h-11 cursor-pointer items-center gap-2 px-2',
      className
    )}
  >
    <SwitchPrimitive.Root
      className='relative h-6 w-10 shrink-0 cursor-pointer rounded-pill border border-border-strong bg-surface transition-colors duration-(--duration-base) ease-base data-[state=checked]:border-accent-fill data-[state=checked]:bg-accent-fill'
      {...props}
    >
      <SwitchPrimitive.Thumb className='block size-4 translate-x-0.75 rounded-full bg-muted transition-[translate,background-color] duration-(--duration-base) ease-base data-[state=checked]:translate-x-4.75 data-[state=checked]:bg-on-accent-fill' />
    </SwitchPrimitive.Root>
    <Typography
      as='span'
      variant='caption'
      tone='text'
    >
      {label}
    </Typography>
  </label>
);
