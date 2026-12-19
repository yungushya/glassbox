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

const SECTION_IDS = ['order-dashboard-brief', 'order-dashboard-work'] as const;

export const OrderDashboardScreen = () => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.orderDashboardBrief}>
          <Section
            id='order-dashboard-brief'
            mark={1}
            title='orders.dashboard.title'
            titleVariant='h1'
            isActive={activeId === 'order-dashboard-brief'}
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
          mark={2}
          title='orders.dashboard.work.title'
          isActive={activeId === 'order-dashboard-work'}
        >
          <OrderDashboard />
        </Section>
      </RouteMain>
    </div>
  );
};
