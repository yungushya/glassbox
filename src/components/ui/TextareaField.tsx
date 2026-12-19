import type { ComponentProps, ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { fieldControlClassName } from '@/components/ui/fieldControl';
import { FieldFrame } from '@/components/ui/FieldFrame';

interface ITextareaFieldProps extends Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'id'
> {
  label: string;
  hint?: string;
  counter?: string;
  counterTone?: ComponentProps<typeof FieldFrame>['counterTone'];
  error?: string;
}

export const TextareaField = ({
  label,
  hint,
  counter,
  counterTone,
  error,
  className,
  ...props
}: ITextareaFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    counter={counter}
    counterTone={counterTone}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <textarea
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          fieldControlClassName,
          'min-h-32 resize-y rounded-md py-3'
        )}
        {...props}
      />
    )}
  </FieldFrame>
);
