import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { OrdersScreen } from '@/screens/orders/OrdersScreen';

export const buildOrdersMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.orders,
    title: messages.meta.ordersTitle
  });
};

export const OrdersRoute = () => <OrdersScreen />;
