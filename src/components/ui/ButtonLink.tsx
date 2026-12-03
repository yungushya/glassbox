import Link from 'next/link';

import type { VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { buttonVariants } from './Button';

interface IButtonLinkProps
  extends
    ComponentPropsWithoutRef<typeof Link>,
    VariantProps<typeof buttonVariants> {}

export const ButtonLink = ({
  variant,
  className,
  ...props
}: IButtonLinkProps) => (
  <Link
    className={cn(buttonVariants({ variant }), 'no-underline', className)}
    {...props}
  />
);
