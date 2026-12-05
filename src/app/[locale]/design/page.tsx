import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildDesignMetadata, DesignRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/design'>): Promise<Metadata> =>
  buildDesignMetadata(await resolveLocale(params));

export default async function DesignPage({
  params
}: PageProps<'/[locale]/design'>) {
  await resolveLocale(params);

  return <DesignRoute />;
}
