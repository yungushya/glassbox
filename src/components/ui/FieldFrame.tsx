import { useId } from 'react';

import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from './Typography';

export interface IFieldControl {
  id: string;
  describedBy: string | undefined;
  invalid: true | undefined;
}

interface IFieldFrameProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (control: IFieldControl) => ReactNode;
}

export const FieldFrame = ({
  label,
  hint,
  error,
  className,
  children
}: IFieldFrameProps) => {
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

      {children({ id, describedBy, invalid: error ? true : undefined })}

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
