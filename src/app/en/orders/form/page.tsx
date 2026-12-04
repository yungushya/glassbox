import type { Metadata } from 'next';

import { buildOrderFormMetadata, OrderFormRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildOrderFormMetadata('en');

export default function OrderFormPage() {
  return <OrderFormRoute />;
}
