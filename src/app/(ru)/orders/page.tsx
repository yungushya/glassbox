import type { Metadata } from 'next';

import { buildOrdersMetadata, OrdersRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildOrdersMetadata('ru');

export default function OrdersPage() {
  return <OrdersRoute />;
}
