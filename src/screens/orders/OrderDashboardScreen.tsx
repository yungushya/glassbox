'use client';

import { XRAY_IDS } from '@/modules/glass';
import {
  DASHBOARD_BRIEF_POINTS,
  OrderDashboard,
  OrderPageIntro
} from '@/modules/orders';

import { BleedMain } from '@/components/layout';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderDashboardScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <BleedMain>
        <OrderPageIntro
          id='order-dashboard-brief'
          xrayId={XRAY_IDS.orderDashboardBrief}
          title='orders.dashboard.title'
          lead='orders.dashboard.lead'
          goal='orders.dashboard.brief.goal'
          points={DASHBOARD_BRIEF_POINTS}
        />

        <OrderDashboard />
      </BleedMain>
    </div>
  );
};
