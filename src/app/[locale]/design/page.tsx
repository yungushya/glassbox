import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildDesignMetadata, DesignRoute } from '@/screens';

import { HIDDEN_PAGES_ENABLED } from '@/config/hiddenPages';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/design'>): Promise<Metadata> => {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  return buildDesignMetadata(await resolveLocale(params));
};

export default async function DesignPage({
  params
}: PageProps<'/[locale]/design'>) {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  await resolveLocale(params);

  return <DesignRoute />;
}
