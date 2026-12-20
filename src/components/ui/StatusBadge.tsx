import { cva } from 'class-variance-authority';
import {
  Check,
  CircleCheck,
  CircleDot,
  Clock,
  Pencil,
  RefreshCw
} from 'lucide-react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { Typography } from '@/components/ui/Typography';

const STATUS_ICONS = {
  accepted: Check,
  fixed: Pencil,
  rewritten: RefreshCw,
  new: CircleDot,
  progress: Clock,
  done: CircleCheck
} as const;

export type TStatus = keyof typeof STATUS_ICONS;

export type TGlassStatus = 'accepted' | 'fixed' | 'rewritten';

export type TRowStatus = Exclude<TStatus, TGlassStatus>;

const statusVariants = cva(
  'inline-flex items-center gap-2 justify-self-start rounded-pill border-(length:--border-width-segment) border-on-status px-3 py-1 font-bold transition-swap',
  {
    variants: {
      status: {
        accepted: 'bg-accepted',
        fixed: 'bg-fixed',
        rewritten: 'bg-rewritten',
        new: 'border-dashed bg-rewritten',
        progress: 'bg-fixed',
        done: 'bg-accepted'
      }
    }
  }
);

type TStatusBadgeProps = { className?: string } & (
  | { status: TGlassStatus; label?: undefined }
  | { status: TRowStatus; label: string }
);

export const StatusBadge = ({
  status,
  label,
  className
}: TStatusBadgeProps) => {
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

      {label ?? <IntlText path={`glass.status.${status as TGlassStatus}`} />}
    </Typography>
  );
};
