import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildHomeMetadata, HomeRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]'>): Promise<Metadata> =>
  buildHomeMetadata(await resolveLocale(params));

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  return <HomeRoute locale={await resolveLocale(params)} />;
}
