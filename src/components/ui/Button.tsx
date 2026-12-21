import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

export const buttonShellVariants = cva(
  'group/button relative inline-flex cursor-pointer rounded-pill disabled:pointer-events-none data-magnet:before:absolute data-magnet:before:-inset-2 data-magnet:before:rounded-[inherit]',
  {
    variants: {
      variant: {
        primary: '',
        secondary: '',
        ink: '',
        link: 'min-h-6 rounded-sm',
        inline: 'min-h-6 rounded-none'
      },
      size: {
        md: '',
        compact: ''
      }
    },
    compoundVariants: [
      {
        variant: ['primary', 'secondary', 'ink'],
        size: 'md',
        class: 'min-h-14'
      },
      {
        variant: ['primary', 'secondary', 'ink'],
        size: 'compact',
        class: 'min-h-11'
      }
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md'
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
          'border-border-strong bg-surface text-text group-hover/button:border-inverse group-hover/button:bg-inverse group-hover/button:text-on-inverse group-disabled/button:border-disabled-edge group-disabled/button:text-disabled group-disabled/button:opacity-100 in-data-site-header:border-(length:--border-width-rail) in-data-site-header:border-text',
        ink: 'border-border-strong bg-text text-bg group-hover/button:border-hover-fill group-hover/button:bg-hover-fill group-hover/button:text-on-hover-fill',
        inline:
          'min-h-6 rounded-none border-transparent bg-transparent px-0 font-body text-caption font-semibold text-text underline decoration-accent-text decoration-3 underline-offset-[0.25em] group-hover/button:bg-accent-fill group-hover/button:text-on-accent-fill group-active/button:bg-accent-fill group-active/button:text-on-accent-fill',
        link: 'min-h-6 border-transparent bg-transparent px-1.5 font-body text-body font-semibold text-text underline decoration-accent-text decoration-3 underline-offset-[0.25em] group-hover/button:bg-accent-fill group-hover/button:text-on-accent-fill group-active/button:bg-accent-fill group-active/button:text-on-accent-fill'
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
    VariantProps<typeof buttonShellVariants> {
  hasMagnet?: boolean;
}

export const Button = ({
  variant,
  size,
  className,
  children,
  hasMagnet = true,
  type = 'button',
  ...props
}: IButtonProps) => (
  <button
    type={type}
    data-magnet={
      hasMagnet && variant !== 'link' && variant !== 'inline' ? '' : undefined
    }
    className={cn(buttonShellVariants({ variant, size }), className)}
    {...props}
  >
    <span
      data-button-face=''
      data-magnet-layer={
        hasMagnet && variant !== 'link' && variant !== 'inline' ? '' : undefined
      }
      className={cn(buttonFaceVariants({ variant }))}
    >
      {children}
    </span>
  </button>
);
