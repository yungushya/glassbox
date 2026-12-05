import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { fieldControlClassName } from './fieldControl';
import { FieldFrame } from './FieldFrame';

interface ITextareaFieldProps extends Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'id'
> {
  label: string;
  hint?: string;
  counter?: string;
  error?: string;
}

export const TextareaField = ({
  label,
  hint,
  counter,
  error,
  className,
  ...props
}: ITextareaFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    counter={counter}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <textarea
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(fieldControlClassName, 'min-h-32 resize-y py-2')}
        {...props}
      />
    )}
  </FieldFrame>
);
