import { Info } from 'lucide-react';

import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

export const NoDataBadge = () => (
  <Typography
    as='span'
    variant='caption'
    tone='text'
    weight='bold'
    className='inline-flex items-center gap-2 justify-self-start rounded-pill border border-border-strong px-3 py-1'
  >
    <Info
      aria-hidden='true'
      className='size-4 shrink-0'
    />

    <IntlText path='glass.note.noData' />
  </Typography>
);
