import type { Metadata } from 'next';

import { buildStackMetadata, StackRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildStackMetadata('en');

export default function StackPage() {
  return <StackRoute />;
}
