'use client';

import { type ComponentPropsWithoutRef, type ReactNode, useRef } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

import { cn } from '@/lib/cn';

import { useSettleScroll } from '@/hooks/useSettleScroll';

import {
  buttonFaceVariants,
  buttonShellVariants
} from '@/components/ui/Button';
import {
  iconButtonClassName,
  iconButtonFaceClassName
} from '@/components/ui/IconButton';
import { Typography } from '@/components/ui/Typography';

export const Sheet = DialogPrimitive.Root;

interface ISheetContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  children: ReactNode;
}

interface ISheetBodyProps {
  children: ReactNode;
}

const SheetBody = ({ children }: ISheetBodyProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useSettleScroll(scrollRef, 'open');

  return (
    <div
      ref={scrollRef}
      data-lenis-prevent
      className='[scrollbar-gutter:stable] overflow-y-auto overscroll-contain p-(--gutter) data-settling:overflow-y-hidden'
    >
      {children}
    </div>
  );
};

export const SheetContent = ({
  className,
  children,
  ...props
}: ISheetContentProps) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className='fixed inset-0 z-(--z-sheet) bg-scrim data-[state=closed]:animate-glass-out data-[state=open]:animate-dim-in' />

    <DialogPrimitive.Content
      data-settle-scope=''
      className={cn(
        'fixed inset-x-0 bottom-0 z-(--z-sheet) flex max-h-[80dvh] flex-col rounded-t-md border-t-(length:--border-width-control) border-border-strong bg-raised shadow-sheet data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in',
        className
      )}
      {...props}
    >
      <SheetBody>{children}</SheetBody>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
);

export const SheetTitle = ({
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) => (
  <DialogPrimitive.Title
    asChild
    {...props}
  >
    <Typography
      as='h2'
      variant='h3'
      tone='text'
    >
      {children}
    </Typography>
  </DialogPrimitive.Title>
);

export const SheetDescription = ({
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) => (
  <DialogPrimitive.Description
    asChild
    {...props}
  >
    <Typography
      as='p'
      variant='caption'
    >
      {children}
    </Typography>
  </DialogPrimitive.Description>
);

interface ISheetCloseProps extends Omit<
  ComponentPropsWithoutRef<typeof DialogPrimitive.Close>,
  'children' | 'aria-label'
> {
  label: string;
}

export const SheetClose = ({
  label,
  className,
  ...props
}: ISheetCloseProps) => (
  <DialogPrimitive.Close
    aria-label={label}
    data-icon-button=''
    className={cn(buttonShellVariants(), iconButtonClassName, className)}
    {...props}
  >
    <span
      data-button-face=''
      className={cn(
        buttonFaceVariants({ variant: 'secondary' }),
        iconButtonFaceClassName
      )}
    >
      <X
        aria-hidden='true'
        className='size-5'
      />
    </span>
  </DialogPrimitive.Close>
);
