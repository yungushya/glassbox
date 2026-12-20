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
  className,
  children,
  ...props
}: IButtonLinkProps) => (
  <Link
    className={cn(
      buttonShellVariants({ variant }),
      variant !== 'link' && 'no-underline',
      className
    )}
    {...props}
  >
    <span
      data-button-face=''
      className={cn(buttonFaceVariants({ variant }))}
    >
      {children}
    </span>
  </Link>
);
