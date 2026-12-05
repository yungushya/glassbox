import type { ComponentProps } from 'react';

import { FieldFrame } from './FieldFrame';
import { Select } from './Select';

type TSelectProps = Omit<
  ComponentProps<typeof Select>,
  'id' | 'aria-invalid' | 'aria-describedby'
>;

interface ISelectFieldProps extends TSelectProps {
  label: string;
  hint?: string;
  error?: string;
}

export const SelectField = ({
  label,
  hint,
  error,
  className,
  ...props
}: ISelectFieldProps) => (
  <FieldFrame
    label={label}
    hint={hint}
    error={error}
    className={className}
  >
    {({ id, describedBy, invalid }) => (
      <Select
        id={id}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        {...props}
      />
    )}
  </FieldFrame>
);
