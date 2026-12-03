import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

const buttonVariants = cva(
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-pill border-2 px-6 font-semibold transition-[translate,box-shadow,border-color] duration-(--duration-press) ease-hard enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary:
          'border-transparent bg-accent-fill text-on-accent-fill shadow-hard-echo enabled:hover:shadow-hard-echo-lift enabled:active:translate-x-1 enabled:active:translate-y-1 enabled:active:shadow-none',
        secondary:
          'border-border-strong bg-surface text-text enabled:hover:border-accent-text enabled:hover:shadow-hard enabled:active:translate-x-0 enabled:active:translate-y-0 enabled:active:shadow-none',
        ghost:
          'border-transparent bg-transparent text-accent-text underline underline-offset-[0.25em] enabled:hover:border-accent-text enabled:hover:shadow-hard enabled:active:translate-x-0 enabled:active:translate-y-0 enabled:active:shadow-none'
      }
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
);

interface IButtonProps
  extends
    ComponentPropsWithoutRef<'button'>,
    VariantProps<typeof buttonVariants> {}

export const Button = ({
  variant,
  className,
  type = 'button',
  ...props
}: IButtonProps) => (
  <button
    type={type}
    className={cn(buttonVariants({ variant }), className)}
    {...props}
  />
);
