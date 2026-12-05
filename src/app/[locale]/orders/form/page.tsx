import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildOrderFormMetadata, OrderFormRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/orders/form'>): Promise<Metadata> =>
  buildOrderFormMetadata(await resolveLocale(params));

export default async function OrderFormPage({
  params
}: PageProps<'/[locale]/orders/form'>) {
  await resolveLocale(params);

  return <OrderFormRoute />;
}
