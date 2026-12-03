import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { OrderDashboardScreen } from '@/screens';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.orderDashboardTitle,
    alternates: { canonical: ROUTES.orderDashboard }
  };
};

export default function OrderDashboardPage() {
  return <OrderDashboardScreen />;
}
