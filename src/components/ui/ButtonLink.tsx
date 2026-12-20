'use client';

import type { VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { Link } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import {
  buttonFaceVariants,
  buttonShellVariants
} from '@/components/ui/Button';

interface IButtonLinkProps
  extends
    ComponentPropsWithoutRef<typeof Link>,
    VariantProps<typeof buttonShellVariants> {}

export const ButtonLink = ({
  variant,
  size,
  className,
  children,
  ...props
}: IButtonLinkProps) => (
  <Link
    data-magnet={variant === 'link' ? undefined : ''}
    className={cn(
      buttonShellVariants({ variant, size }),
      variant !== 'link' && 'no-underline',
      className
    )}
    {...props}
  >
    <span
      data-button-face=''
      data-magnet-layer={variant === 'link' ? undefined : ''}
      className={cn(buttonFaceVariants({ variant }))}
    >
      {children}
    </span>
  </Link>
);
