import type { RefObject } from 'react';

import { cn } from '@/lib/cn';

interface IGlassScanBandProps {
  bandRef: RefObject<HTMLDivElement | null>;
}

const LAYER =
  'pointer-events-none absolute -top-(--scan-band) left-0 z-(--z-scan) h-(--scan-band) w-full translate-y-(--scan-y,0px) will-change-transform';

export const GlassScanBand = ({ bandRef }: IGlassScanBandProps) => (
  <div
    ref={bandRef}
    aria-hidden='true'
    data-glass-scan-band=''
    className='contents'
  >
    <div className={cn(LAYER, 'bg-scan-flip mix-blend-difference')} />

    <div className={cn(LAYER, 'bg-scan mix-blend-multiply')} />
  </div>
);
