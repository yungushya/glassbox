import type { Metadata } from 'next';

import { buildHomeMetadata, HomeRoute } from '@/screens';

export const generateMetadata = (): Metadata => buildHomeMetadata('ru');

export default function HomePage() {
  return <HomeRoute locale='ru' />;
}
