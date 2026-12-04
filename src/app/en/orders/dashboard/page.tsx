import type { Metadata } from 'next';

import { buildOrderDashboardMetadata, OrderDashboardRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildOrderDashboardMetadata('en');

export default function OrderDashboardPage() {
  return <OrderDashboardRoute />;
}
