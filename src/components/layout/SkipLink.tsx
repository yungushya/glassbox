'use client';

import { IntlText } from '@/contexts/intl';

import { MAIN_ID } from '@/constants/navigation';

export const SkipLink = () => (
  <a
    href={`#${MAIN_ID}`}
    className='sr-only rounded-pill border-2 border-border-strong bg-raised px-4 py-2 font-semibold text-text no-underline focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-(--z-skip)'
  >
    <IntlText path='layout.skip' />
  </a>
);
