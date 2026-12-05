import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { OrderTableScreen } from '@/screens/orders/OrderTableScreen';

export const buildOrderTableMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.orderTable,
    title: messages.meta.orderTableTitle
  });
};

export const OrderTableRoute = () => <OrderTableScreen />;
