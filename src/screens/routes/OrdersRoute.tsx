import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { Locale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { OrdersScreen } from '../orders/OrdersScreen';

export const buildOrdersMetadata = async (
  locale: Locale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.orders,
    title: messages.meta.ordersTitle
  });
};

export const OrdersRoute = () => <OrdersScreen />;
