import type { Metadata } from 'next';

import { buildOrderTableMetadata, OrderTableRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildOrderTableMetadata('en');

export default function OrderTablePage() {
  return <OrderTableRoute />;
}
