'use client';

import { useId } from 'react';

import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { useHeldValue } from '@/hooks/useHeldValue';

import { Collapse } from '@/components/ui/Collapse';
import { Typography } from '@/components/ui/Typography';

export interface IFieldControl {
  id: string;
  describedBy: string | undefined;
  invalid: true | undefined;
}

interface IFieldFrameProps {
  label: string;
  hint?: string;
  counter?: string;
  counterTone?: 'muted' | 'accent' | 'error';
  error?: string;
  className?: string;
  children: (control: IFieldControl) => ReactNode;
}

export const FieldFrame = ({
  label,
  hint,
  counter,
  counterTone,
  error,
  className,
  children
}: IFieldFrameProps) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const counterId = `${id}-counter`;
  const errorId = `${id}-error`;
  const heldError = useHeldValue(error);
  const describedBy =
    cn(error && errorId, hint && hintId, counter && counterId) || undefined;

  return (
    <div className={cn('grid', className)}>
      <div className='grid gap-2'>
        <Typography
          as='label'
          variant='label'
          htmlFor={id}
        >
          {label}
        </Typography>

        {children({ id, describedBy, invalid: error ? true : undefined })}

        {(hint || counter) && (
          <div className='flex justify-between gap-3'>
            {hint && (
              <Typography
                id={hintId}
                variant='caption'
              >
                {hint}
              </Typography>
            )}

            {counter && (
              <Typography
                id={counterId}
                variant='caption'
                tone={counterTone === 'muted' ? undefined : counterTone}
                className='ml-auto tabular-nums'
              >
                {counter}
              </Typography>
            )}
          </div>
        )}
      </div>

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
