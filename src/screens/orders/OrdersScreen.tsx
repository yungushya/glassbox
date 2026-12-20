'use client';

import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SLAB_BODY } from '@/constants/poster';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { OrderList } from '@/modules/orders';

import { BleedMain, PosterSlab } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrdersScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <BleedMain>
        <PosterSlab
          id='orders-list'
          surface='cobalt'
          className='pt-[clamp(4rem,9vw,8rem)]'
        >
          <XRayBlock
            id={XRAY_IDS.ordersList}
            className={cn(SLAB_BODY, 'grid gap-[clamp(2rem,4vw,3.5rem)]')}
          >
            <div
              data-reveal-target
              className='grid gap-6'
            >
              <Typography
                id='orders-list-title'
                as='h1'
                variant='h1'
                className='[font-weight:800]'
              >
                <IntlText path='orders.title' />
              </Typography>

              <Typography
                variant='lead'
                className='max-w-[34rem]'
              >
                <IntlText path='orders.lead' />
              </Typography>
            </div>

            <OrderList />
          </XRayBlock>
        </PosterSlab>
      </BleedMain>
    </div>
  );
};
