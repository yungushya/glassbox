import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildOrderDashboardMetadata, OrderDashboardRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/orders/dashboard'>): Promise<Metadata> =>
  buildOrderDashboardMetadata(await resolveLocale(params));

export default async function OrderDashboardPage({
  params
}: PageProps<'/[locale]/orders/dashboard'>) {
  await resolveLocale(params);

  return <OrderDashboardRoute />;
}
