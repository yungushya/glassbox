import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

import { FieldFrame } from './FieldFrame';

interface INativeSelectFieldProps extends Omit<
  ComponentPropsWithoutRef<'select'>,
  'id'
> {
  label: string;
  hint?: string;
  error?: string;
}

export const NativeSelectField = ({
  label,
  hint,
  error,
  className,
  children,
  ...props
}: INativeSelectFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <div className='relative grid'>
        <select
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className='min-h-11 appearance-none rounded-sm border border-border-strong bg-raised pr-10 pl-3 text-text aria-invalid:border-error'
          {...props}
        >
          {children}
        </select>

        <ChevronDown
          aria-hidden='true'
          className='pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted'
        />
      </div>
    )}
  </FieldFrame>
);
