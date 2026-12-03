import { useId } from 'react';

import { CircleAlert } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { Input } from './Input';
import { Typography } from './Typography';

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
}: IFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = cn(error && errorId, hint && hintId) || undefined;

  return (
    <div className={cn('grid gap-2', className)}>
      <Typography
        as='label'
        variant='label'
        htmlFor={id}
      >
        {label}
      </Typography>

      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />

      {hint && (
        <Typography
          id={hintId}
          variant='caption'
        >
          {hint}
        </Typography>
      )}

      {error && (
        <Typography
          id={errorId}
          variant='caption'
          tone='error'
          className='flex items-center gap-1'
        >
          <CircleAlert
            aria-hidden='true'
            className='size-4 shrink-0'
          />

          {error}
        </Typography>
      )}
    </div>
  );
};
