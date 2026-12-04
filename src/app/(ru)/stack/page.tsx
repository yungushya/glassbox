import type { Metadata } from 'next';

import { buildStackMetadata, StackRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildStackMetadata('ru');

export default function StackPage() {
  return <StackRoute />;
}
