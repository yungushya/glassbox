import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { OrderDashboardScreen } from '@/screens/orders/OrderDashboardScreen';

export const buildOrderDashboardMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.orderDashboard,
    title: messages.meta.orderDashboardTitle
  });
};

export const OrderDashboardRoute = () => <OrderDashboardScreen />;
