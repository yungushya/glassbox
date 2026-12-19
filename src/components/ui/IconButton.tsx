import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { buttonVariants } from '@/components/ui/Button';

interface IIconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  'aria-label': string;
  isPressed?: boolean;
  children: ComponentProps<'button'>['children'];
}

export const iconButtonClassName =
  'size-11 min-h-11 min-w-11 flex-none aspect-square px-0';

export const IconButton = ({
  isPressed,
  className,
  type = 'button',
  ...props
}: IIconButtonProps) => (
  <button
    type={type}
    data-icon-button=''
    aria-pressed={isPressed}
    className={cn(
      buttonVariants({ variant: isPressed ? 'primary' : 'secondary' }),
      iconButtonClassName,
      className
    )}
    {...props}
  />
);
