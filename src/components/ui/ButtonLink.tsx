'use client';

import type { VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { Link } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { buttonVariants } from '@/components/ui/Button';

interface IButtonLinkProps
  extends
    ComponentPropsWithoutRef<typeof Link>,
    VariantProps<typeof buttonVariants> {}

export const ButtonLink = ({
  variant,
  className,
  ...props
}: IButtonLinkProps) => {
  return (
    <Link
      className={cn(
        buttonVariants({ variant }),
        variant !== 'link' && 'no-underline',
        className
      )}
      {...props}
    />
  );
};
