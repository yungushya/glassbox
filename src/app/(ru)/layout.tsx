import type { Metadata } from 'next';

import { buildRootMetadata, RootShell } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildRootMetadata('ru');

export default function RuLayout({ children }: LayoutProps<'/'>) {
  return <RootShell locale='ru'>{children}</RootShell>;
}
