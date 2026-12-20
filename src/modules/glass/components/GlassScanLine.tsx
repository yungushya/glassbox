import type { RefObject } from 'react';

import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

interface IGlassScanLineProps {
  lineRef: RefObject<HTMLDivElement | null>;
}

export const GlassScanLine = ({ lineRef }: IGlassScanLineProps) => (
  <div
    ref={lineRef}
    aria-hidden='true'
    data-glass-scan-line=''
    className='absolute top-0 left-0 w-full'
  >
    <div className='h-(--scan-thickness) bg-scan-edge shadow-scan' />

    <Typography
      as='span'
      data-glass-scan-label=''
      variant='caption'
      tone='onAccentFill'
      weight='bold'
      className='absolute top-3 left-(--gutter) rounded-pill border-2 border-on-accent-fill bg-accent-fill px-3 leading-relaxed text-on-accent-fill rail:left-[calc(var(--rail-width)+var(--gutter))]'
    >
      <IntlText path='glass.scan' />
    </Typography>
  </div>
);
