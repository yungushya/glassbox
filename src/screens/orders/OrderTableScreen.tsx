'use client';

import { XRAY_IDS } from '@/modules/glass';
import {
  ORDER_TABLE_BRIEF_POINTS,
  OrderPageIntro,
  OrderTable,
  OrderWorkSlab
} from '@/modules/orders';

import { BleedMain } from '@/components/layout';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderTableScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <BleedMain>
        <OrderPageIntro
          id='order-table-brief'
          xrayId={XRAY_IDS.orderTableBrief}
          title='orders.table.title'
          lead='orders.table.lead'
          goal='orders.table.brief.goal'
          points={ORDER_TABLE_BRIEF_POINTS}
        />

        <OrderWorkSlab
          id='order-table-work'
          surface='paper'
          xrayId={XRAY_IDS.orderTableWork}
          title='orders.table.work.title'
        >
          <OrderTable />
        </OrderWorkSlab>
      </BleedMain>
    </div>
  );
};
