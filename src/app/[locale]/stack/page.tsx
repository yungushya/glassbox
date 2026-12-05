import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildStackMetadata, StackRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/stack'>): Promise<Metadata> =>
  buildStackMetadata(await resolveLocale(params));

export default async function StackPage({
  params
}: PageProps<'/[locale]/stack'>) {
  await resolveLocale(params);

  return <StackRoute />;
}
