import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

export const buttonVariants = cva(
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-pill frame-control px-6 font-heading text-button font-semibold transition-lift not-disabled:hover:-translate-x-0.5 not-disabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary:
          'border-on-accent-fill bg-accent-fill text-on-accent-fill shadow-hard-echo not-disabled:hover:shadow-hard-echo-lift not-disabled:active:translate-x-1 not-disabled:active:translate-y-1 not-disabled:active:shadow-none',
        secondary:
          'border-border-strong bg-surface text-text not-disabled:hover:border-accent-text not-disabled:hover:shadow-hard not-disabled:active:translate-x-0 not-disabled:active:translate-y-0 not-disabled:active:shadow-none',
        link: 'min-h-6 border-transparent bg-transparent px-1.5 font-body text-body font-semibold text-accent-text underline decoration-1 underline-offset-[0.25em] not-disabled:hover:translate-x-0 not-disabled:hover:translate-y-0 not-disabled:hover:text-text not-disabled:hover:decoration-3 not-disabled:active:text-text'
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
