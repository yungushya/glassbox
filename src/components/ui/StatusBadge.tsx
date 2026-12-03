import { cva } from 'class-variance-authority';
import { Check, Pencil, RefreshCw } from 'lucide-react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { Typography } from './Typography';

const STATUS_ICONS = {
  accepted: Check,
  fixed: Pencil,
  rewritten: RefreshCw
} as const;

export type TStatus = keyof typeof STATUS_ICONS;

const statusVariants = cva(
  'inline-flex items-center gap-2 justify-self-start rounded-pill px-3 py-1 font-bold transition-swap',
  {
    variants: {
      status: {
        accepted: 'bg-accepted',
        fixed: 'bg-fixed',
        rewritten: 'bg-rewritten'
      }
    }
  }
);

interface IStatusBadgeProps {
  status: TStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: IStatusBadgeProps) => {
  const Icon = STATUS_ICONS[status];

  return (
    <Typography
      as='span'
      variant='caption'
      tone='onStatus'
      className={cn(statusVariants({ status }), className)}
      data-status={status}
    >
      <Icon
        aria-hidden='true'
        className='size-4 shrink-0'
      />

      <IntlText path={`glass.status.${status}`} />
    </Typography>
  );
};
