'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { buttonVariants } from '@/components/ui/Button';
import { iconButtonClassName } from '@/components/ui/IconButton';
import { Typography } from '@/components/ui/Typography';

export const Sheet = DialogPrimitive.Root;

interface ISheetContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  children: ReactNode;
}

export const SheetContent = ({
  className,
  children,
  ...props
}: ISheetContentProps) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className='fixed inset-0 z-(--z-sheet) bg-scrim data-[state=closed]:animate-glass-out data-[state=open]:animate-dim-in' />

    <DialogPrimitive.Content
      className={cn(
        'fixed inset-x-0 bottom-0 z-(--z-sheet) flex max-h-[80dvh] flex-col rounded-t-md border-t-2 border-accent bg-raised data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in',
        className
      )}
      {...props}
    >
      <div
        data-lenis-prevent
        className='overflow-y-auto overscroll-contain p-(--gutter)'
      >
        {children}
      </div>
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
    className={cn(
      buttonVariants({ variant: 'secondary' }),
      iconButtonClassName,
      className
    )}
    {...props}
  >
    <X
      aria-hidden='true'
      className='size-5'
    />
  </DialogPrimitive.Close>
);
