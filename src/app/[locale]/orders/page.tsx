import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildOrdersMetadata, OrdersRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/orders'>): Promise<Metadata> =>
  buildOrdersMetadata(await resolveLocale(params));

export default async function OrdersPage({
  params
}: PageProps<'/[locale]/orders'>) {
  await resolveLocale(params);

  return <OrdersRoute />;
}
