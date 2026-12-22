import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import {
  buttonFaceVariants,
  buttonShellVariants
} from '@/components/ui/Button';

interface IIconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  'aria-label': string;
  isPressed?: boolean;
  isCompact?: boolean;
  tone?: 'default' | 'accent';
  children: ComponentProps<'button'>['children'];
}

export const iconButtonClassName =
  'size-11 min-h-11 min-w-11 flex-none aspect-square';

export const iconButtonFaceClassName = 'min-h-0 px-0';

const compactFaceClassName =
  'max-rail:size-9 max-rail:flex-none max-rail:self-center max-rail:[&_svg]:size-4';

export const IconButton = ({
  isPressed,
  isCompact = false,
  tone = 'default',
  className,
  children,
  type = 'button',
  ...props
}: IIconButtonProps) => (
  <button
    type={type}
    data-icon-button=''
    aria-pressed={isPressed}
    className={cn(
      buttonShellVariants(),
      iconButtonClassName,
      isCompact && 'max-rail:justify-center',
      className
    )}
    {...props}
  >
    <span
      data-button-face=''
      className={cn(
        buttonFaceVariants({
          variant: isPressed || tone === 'accent' ? 'primary' : 'secondary'
        }),
        iconButtonFaceClassName,
        isCompact && compactFaceClassName
      )}
    >
      {children}
    </span>
  </button>
);
