import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildStackMetadata, StackRoute } from '@/screens';

import { HIDDEN_PAGES_ENABLED } from '@/config/hiddenPages';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/stack'>): Promise<Metadata> => {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  return buildStackMetadata(await resolveLocale(params));
};

export default async function StackPage({
  params
}: PageProps<'/[locale]/stack'>) {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  await resolveLocale(params);

  return <StackRoute />;
}
