import type { Metadata } from 'next';

import { buildDesignMetadata, DesignRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildDesignMetadata('ru');

export default function DesignPage() {
  return <DesignRoute />;
}
