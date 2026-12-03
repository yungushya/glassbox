import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { OrdersScreen } from '@/screens';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.ordersTitle,
    alternates: { canonical: ROUTES.orders }
  };
};

export default function OrdersPage() {
  return <OrdersScreen />;
}
