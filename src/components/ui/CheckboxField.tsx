'use client';

import { useId } from 'react';

import { Check, CircleAlert } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import { useHeldValue } from '@/hooks/useHeldValue';

import { Collapse } from '@/components/ui/Collapse';
import { Typography } from '@/components/ui/Typography';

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
  const heldError = useHeldValue(error);

  return (
    <div className={cn('grid', className)}>
      <label
        htmlFor={id}
        className='flex min-h-11 cursor-pointer items-center gap-3'
      >
        <span className='relative grid size-7 shrink-0 place-items-center'>
          <input
            id={id}
            type='checkbox'
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className='peer size-7 cursor-pointer appearance-none rounded-sm border-(length:--border-width-control) border-border-strong bg-raised transition-swap checked:border-accent-fill checked:bg-accent-fill aria-invalid:border-error'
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

      <Collapse
        isOpen={Boolean(error)}
        innerClassName='pt-2'
      >
        <Typography
          id={errorId}
          variant='caption'
          tone='onError'
          className='inline-flex items-center gap-1.5 rounded-pill bg-error px-3 py-1 font-semibold'
        >
          <CircleAlert
            aria-hidden='true'
            className='size-4 shrink-0'
          />

          {heldError}
        </Typography>
      </Collapse>
    </div>
  );
};
