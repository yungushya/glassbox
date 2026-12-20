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
          'border-on-accent-fill bg-accent-fill text-on-accent-fill group-hover/button:border-hover-fill group-hover/button:bg-hover-fill group-hover/button:text-on-hover-fill',
        secondary:
          'border-border-strong bg-surface text-text group-hover/button:border-inverse group-hover/button:bg-inverse group-hover/button:text-on-inverse in-data-site-header:rail:border-(length:--border-width-rail) in-data-site-header:rail:border-text',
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
    data-magnet={variant === 'link' ? undefined : ''}
    className={cn(buttonShellVariants({ variant }), className)}
    {...props}
  >
    <span
      data-button-face=''
      data-magnet-layer={variant === 'link' ? undefined : ''}
      className={cn(buttonFaceVariants({ variant }))}
    >
      {children}
    </span>
  </button>
);
