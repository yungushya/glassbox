'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { OrderList } from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrdersScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.ordersList}>
          <Section
            id='orders-list'
            title='orders.title'
            titleVariant='h1'
          >
            <Typography variant='lead'>
              <IntlText path='orders.lead' />
            </Typography>

            <OrderList />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
