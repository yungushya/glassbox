import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

export const buttonShellVariants = cva(
  'group/button relative inline-flex cursor-pointer rounded-pill disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary: 'min-h-11',
        secondary: 'min-h-11',
        link: 'min-h-6 rounded-sm'
      }
    },
    defaultVariants: {
      variant: 'primary'
    }
  }
);

export const buttonFaceVariants = cva(
  'pointer-events-none inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill frame-control px-6 font-heading text-button font-semibold transition-lift group-disabled/button:opacity-60',
  {
    variants: {
      variant: {
        primary:
          'border-on-accent-fill bg-accent-fill text-on-accent-fill shadow-hard-echo group-hover/button:-translate-x-0.5 group-hover/button:-translate-y-0.5 group-hover/button:shadow-hard-echo-lift group-active/button:translate-x-1 group-active/button:translate-y-1 group-active/button:shadow-none',
        secondary:
          'border-border-strong bg-surface text-text group-hover/button:-translate-x-0.5 group-hover/button:-translate-y-0.5 group-hover/button:border-accent-text group-hover/button:shadow-hard group-active/button:translate-x-0 group-active/button:translate-y-0 group-active/button:shadow-none',
        link: 'min-h-6 border-transparent bg-transparent px-1.5 font-body text-body font-semibold text-accent-text underline decoration-3 underline-offset-[0.25em] group-hover/button:bg-accent-fill group-hover/button:text-on-accent-fill group-active/button:bg-accent-fill group-active/button:text-on-accent-fill'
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
    VariantProps<typeof buttonShellVariants> {}

export const Button = ({
  variant,
  className,
  children,
  type = 'button',
  ...props
}: IButtonProps) => (
  <button
    type={type}
    className={cn(buttonShellVariants({ variant }), className)}
    {...props}
  >
    <span
      data-button-face=''
      className={cn(buttonFaceVariants({ variant }))}
    >
      {children}
    </span>
  </button>
);
