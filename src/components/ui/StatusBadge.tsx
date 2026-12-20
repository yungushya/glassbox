import { cva } from 'class-variance-authority';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { Typography } from '@/components/ui/Typography';

const STATUS_KINDS = {
  accepted: 'lime',
  fixed: 'hatch',
  rewritten: 'ink',
  new: 'dashed',
  progress: 'hatch',
  done: 'ink'
} as const;

export type TStatus = keyof typeof STATUS_KINDS;

export type TGlassStatus = 'accepted' | 'fixed' | 'rewritten';

export type TRowStatus = Exclude<TStatus, TGlassStatus>;

const statusVariants = cva(
  'inline-flex items-center justify-self-start rounded-pill border-(length:--border-width-segment) px-4 py-1 font-body text-item font-semibold transition-swap',
  {
    variants: {
      kind: {
        lime: 'border-on-tag-lime bg-tag-lime text-on-tag-lime',
        ink: 'border-border-strong bg-tag-ink text-on-tag-ink',
        hatch:
          'border-on-tag-lime tag-hatch text-on-tag-cobalt motion-safe:animate-stripes',
        dashed: 'border-dashed border-border-strong bg-transparent text-text'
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
}: TStatusBadgeProps) => (
  <Typography
    as='span'
    variant='caption'
    tone='inherit'
    className={cn(statusVariants({ kind: STATUS_KINDS[status] }), className)}
    data-status={status}
  >
    {label ?? <IntlText path={`glass.status.${status as TGlassStatus}`} />}
  </Typography>
);
