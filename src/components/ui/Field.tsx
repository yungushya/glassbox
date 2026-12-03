import type { ComponentPropsWithoutRef } from 'react';

import { FieldFrame } from './FieldFrame';
import { Input } from './Input';

interface IFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

export const Field = ({
  label,
  hint,
  error,
  className,
  ...props
}: IFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <Input
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        {...props}
      />
    )}
  </FieldFrame>
);
