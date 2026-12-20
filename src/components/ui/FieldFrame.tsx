'use client';

import { useId } from 'react';

import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { useHeldValue } from '@/hooks/useHeldValue';

import { Collapse } from '@/components/ui/Collapse';
import { FieldError } from '@/components/ui/FieldError';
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
  const isHintOpen = !error || Boolean(counter);
  const describedBy =
    cn(error && errorId, hint && isHintOpen && hintId, counter && counterId) ||
    undefined;

  return (
    <div className={cn('grid', className)}>
      <div className='grid gap-2'>
        <Typography
          as='label'
          variant='label'
          htmlFor={id}
          className='leading-snug'
        >
          {label}
        </Typography>

        {children({ id, describedBy, invalid: error ? true : undefined })}
      </div>

      {(hint || counter) && (
        <Collapse
          isOpen={isHintOpen}
          contentClassName='pt-2'
        >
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
        </Collapse>
      )}

      <Collapse
        isOpen={Boolean(error)}
        contentClassName='pt-2'
      >
        <FieldError id={errorId}>{heldError}</FieldError>
      </Collapse>
    </div>
  );
};
