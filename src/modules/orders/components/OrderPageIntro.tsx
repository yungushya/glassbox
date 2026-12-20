import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { SLAB_BODY } from '@/constants/poster';
import { ROUTES } from '@/constants/routes';

import { XRayBlock } from '@/modules/glass';
import { OrderBrief } from '@/modules/orders/components/OrderBrief';

import { PosterSlab } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

interface IOrderPageIntroProps {
  id: string;
  xrayId: string;
  title: TMessagePath;
  lead: TMessagePath;
  goal: TMessagePath;
  points: readonly TMessagePath[];
}

export const OrderPageIntro = ({
  id,
  xrayId,
  title,
  lead,
  goal,
  points
}: IOrderPageIntroProps) => (
  <PosterSlab
    id={id}
    surface='cobalt'
    className='pt-[clamp(4rem,9vw,8rem)]'
  >
    <XRayBlock
      id={xrayId}
      className={cn(SLAB_BODY, 'grid gap-[clamp(2rem,4vw,3.5rem)]')}
    >
      <div data-reveal-target>
        <Typography
          id={`${id}-title`}
          as='h1'
          variant='h1'
          className='[font-weight:800]'
        >
          <IntlText path={title} />
        </Typography>
      </div>

      <OrderBrief
        lead={lead}
        goal={goal}
        points={points}
      />

      <div>
        <ButtonLink
          href={ROUTES.orders}
          variant='link'
        >
          <IntlText path='orders.back' />
        </ButtonLink>
      </div>
    </XRayBlock>
  </PosterSlab>
);
