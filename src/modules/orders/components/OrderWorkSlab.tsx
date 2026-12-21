import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { SLAB_BODY } from '@/constants/poster';

import { XRayBlock } from '@/modules/glass';

import { FxHeading } from '@/components/decor';
import { PosterSlab } from '@/components/layout';

interface IOrderWorkSlabProps {
  id: string;
  xrayId?: string;
  title: TMessagePath;
  surface?: 'cobalt' | 'lime' | 'paper';
  className?: string;
  children: ReactNode;
}

const BODY = cn(SLAB_BODY, 'grid min-w-0 gap-[clamp(2rem,4vw,3rem)]');

export const OrderWorkSlab = ({
  id,
  xrayId,
  title,
  surface,
  className,
  children
}: IOrderWorkSlabProps) => {
  const content = (
    <>
      <div data-reveal-target>
        <FxHeading
          id={`${id}-title`}
          path={title}
          effect='reveal'
          className='[font-weight:800]'
        />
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
