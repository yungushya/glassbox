import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Typography } from '@/components/ui/Typography';

interface IFieldErrorProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

export const FieldError = ({ id, className, children }: IFieldErrorProps) => (
  <Typography
    id={id}
    variant='caption'
    tone='onError'
    className={cn(
      'inline-flex items-center gap-1.5 rounded-pill bg-error px-3 py-0.5 font-medium',
      className
    )}
  >
    <CircleAlert
      aria-hidden='true'
      className='size-4 shrink-0'
    />

    {children}
  </Typography>
);
