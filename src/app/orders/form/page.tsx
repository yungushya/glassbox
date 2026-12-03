import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { OrderFormScreen } from '@/screens';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.orderFormTitle,
    alternates: { canonical: ROUTES.orderForm }
  };
};

export default function OrderFormPage() {
  return <OrderFormScreen />;
}
