'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { OrderList } from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

const SECTION_IDS = ['orders-list'] as const;

export const OrdersScreen = () => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.ordersList}>
          <Section
            id='orders-list'
            mark={1}
            title='orders.title'
            titleVariant='h1'
            isActive={activeId === 'orders-list'}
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
