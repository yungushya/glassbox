import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { FieldFrame } from './FieldFrame';

interface ITextareaFieldProps extends Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'id'
> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextareaField = ({
  label,
  hint,
  error,
  className,
  ...props
}: ITextareaFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <textarea
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          'min-h-32 resize-y rounded-sm border border-border-strong bg-raised px-3 py-2 text-text placeholder:text-muted aria-invalid:border-error'
        )}
        {...props}
      />
    )}
  </FieldFrame>
);
