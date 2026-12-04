import type { Metadata } from 'next';

import { buildOrdersMetadata, OrdersRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildOrdersMetadata('en');

export default function OrdersPage() {
  return <OrdersRoute />;
}
