'use client';

import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { ORDER_BRIEF_POINTS, OrderBrief, OrderForm } from '@/modules/orders';

import { RouteMain, Section } from '@/components/layout';
import { ButtonLink } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

const SECTION_IDS = ['order-brief', 'order-form'] as const;

export const OrderFormScreen = () => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.orderBrief}>
          <Section
            id='order-brief'
            mark={1}
            title='orders.form.title'
            titleVariant='h1'
            isActive={activeId === 'order-brief'}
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
            mark={2}
            title='orders.form.work.title'
            isActive={activeId === 'order-form'}
          >
            <OrderForm />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
