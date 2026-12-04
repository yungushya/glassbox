import type { Metadata } from 'next';

import { buildRootMetadata, RootShell } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildRootMetadata('en');

export default function EnLayout({ children }: LayoutProps<'/en'>) {
  return <RootShell locale='en'>{children}</RootShell>;
}
