'use client';

import Link from 'next/link';

import type { VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { useLocalePath } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { buttonVariants } from './Button';

interface IButtonLinkProps
  extends
    ComponentPropsWithoutRef<typeof Link>,
    VariantProps<typeof buttonVariants> {}

export const ButtonLink = ({
  variant,
  className,
  href,
  ...props
}: IButtonLinkProps) => {
  const localize = useLocalePath();

  return (
    <Link
      className={cn(
        buttonVariants({ variant }),
        variant !== 'link' && 'no-underline',
        className
      )}
      href={typeof href === 'string' ? localize(href) : href}
      {...props}
    />
  );
};
