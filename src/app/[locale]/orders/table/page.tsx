import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildOrderTableMetadata, OrderTableRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/orders/table'>): Promise<Metadata> =>
  buildOrderTableMetadata(await resolveLocale(params));

export default async function OrderTablePage({
  params
}: PageProps<'/[locale]/orders/table'>) {
  await resolveLocale(params);

  return <OrderTableRoute />;
}
