import type { ReactNode } from 'react';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { SLAB_BODY } from '@/constants/poster';

import { XRayBlock } from '@/modules/glass';

import { PosterSlab } from '@/components/layout';
import { Typography } from '@/components/ui';

interface IOrderWorkSlabProps {
  id: string;
  xrayId?: string;
  title: TMessagePath;
  surface?: 'cobalt' | 'lime' | 'paper';
  className?: string;
  decor?: ReactNode;
  children: ReactNode;
}

const BODY = cn(SLAB_BODY, 'grid min-w-0 gap-[clamp(2rem,4vw,3rem)]');

export const OrderWorkSlab = ({
  id,
  xrayId,
  title,
  surface,
  className,
  decor,
  children
}: IOrderWorkSlabProps) => {
  const content = (
    <>
      <div data-reveal-target>
        <Typography
          id={`${id}-title`}
          as='h2'
          variant='h2'
          className='[font-weight:800]'
        >
          <IntlText path={title} />
        </Typography>
      </div>

      {children}
    </>
  );

  return (
    <PosterSlab
      id={id}
      surface={surface}
      className={className}
    >
      {decor}

      {xrayId ? (
        <XRayBlock
          id={xrayId}
          className={BODY}
        >
          {content}
        </XRayBlock>
      ) : (
        <div className={BODY}>{content}</div>
      )}
    </PosterSlab>
  );
};
