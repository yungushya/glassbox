'use client';

import { XRAY_IDS } from '@/modules/glass';
import {
  ORDER_BRIEF_POINTS,
  OrderForm,
  OrderPageIntro,
  OrderWorkSlab
} from '@/modules/orders';

import { BleedMain } from '@/components/layout';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderFormScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <BleedMain>
        <OrderPageIntro
          id='order-brief'
          xrayId={XRAY_IDS.orderBrief}
          title='orders.form.title'
          lead='orders.form.lead'
          goal='orders.form.brief.goal'
          points={ORDER_BRIEF_POINTS}
        />

        <OrderWorkSlab
          id='order-form'
          xrayId={XRAY_IDS.orderForm}
          surface='lime'
          title='orders.form.work.title'
        >
          <OrderForm />
        </OrderWorkSlab>
      </BleedMain>
    </div>
  );
};
