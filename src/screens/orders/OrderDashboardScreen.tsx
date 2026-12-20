'use client';

import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  DASHBOARD_BRIEF_POINTS,
  OrderBrief,
  OrderDashboard
} from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { ButtonLink } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderDashboardScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.orderDashboardBrief}>
          <Section
            id='order-dashboard-brief'
            title='orders.dashboard.title'
            titleVariant='h1'
            className='pt-16 md:pt-24'
          >
            <OrderBrief
              lead='orders.dashboard.lead'
              goal='orders.dashboard.brief.goal'
              points={DASHBOARD_BRIEF_POINTS}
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

        <Section
          id='order-dashboard-work'
          title='orders.dashboard.work.title'
        >
          <OrderDashboard />
        </Section>
      </RouteMain>
    </div>
  );
};
