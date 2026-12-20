'use client';

import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  ORDER_TABLE_BRIEF_POINTS,
  OrderBrief,
  OrderTable
} from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { ButtonLink } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderTableScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.orderTableBrief}>
          <Section
            id='order-table-brief'
            title='orders.table.title'
            titleVariant='h1'
            className='pt-16 md:pt-24'
          >
            <OrderBrief
              lead='orders.table.lead'
              goal='orders.table.brief.goal'
              points={ORDER_TABLE_BRIEF_POINTS}
            />

            <div>
              <ButtonLink
                href={ROUTES.orders}
                variant='link'
              >
                <IntlText path='orders.back' />
              </ButtonLink>
            </div>
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.orderTableWork}>
          <Section
            id='order-table-work'
            title='orders.table.work.title'
          >
            <OrderTable />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
