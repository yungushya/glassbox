'use client';

import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { ORDER_BRIEF_POINTS, OrderBrief, OrderForm } from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { ButtonLink } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

export const OrderFormScreen = () => {
  const { rootRef } = useOrdersScreen();

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.orderBrief}>
          <Section
            id='order-brief'
            title='orders.form.title'
            titleVariant='h1'
            className='pt-16 md:pt-24'
          >
            <OrderBrief
              lead='orders.form.lead'
              goal='orders.form.brief.goal'
              points={ORDER_BRIEF_POINTS}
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

        <XRayBlock id={XRAY_IDS.orderForm}>
          <Section
            id='order-form'
            title='orders.form.work.title'
          >
            <OrderForm />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
