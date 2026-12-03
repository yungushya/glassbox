import { useId } from 'react';

import { Check, CircleAlert } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from './Typography';

interface ICheckboxFieldProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'id' | 'type'
> {
  label: string;
  error?: string;
}

export const CheckboxField = ({
  label,
  error,
  className,
  ...props
}: ICheckboxFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={cn('grid gap-2', className)}>
      <label
        htmlFor={id}
        className='flex min-h-11 cursor-pointer items-center gap-3'
      >
        <span className='relative grid size-6 shrink-0 place-items-center'>
          <input
            id={id}
            type='checkbox'
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className='peer size-6 cursor-pointer appearance-none rounded-sm border-2 border-border-strong bg-raised transition-swap checked:border-accent-fill checked:bg-accent-fill aria-invalid:border-error'
            {...props}
          />

          <Check
            aria-hidden='true'
            className='pointer-events-none absolute size-4 text-on-accent-fill opacity-0 peer-checked:opacity-100'
          />
        </span>

        <Typography
          as='span'
          variant='body'
          tone='text'
        >
          {label}
        </Typography>
      </label>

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
