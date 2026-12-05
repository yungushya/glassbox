import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';
import { routing } from '@/contexts/intl/routing';

import { buildRootMetadata, RootShell } from '@/screens';

export const dynamicParams = false;

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

export const generateMetadata = async ({
  params
}: LayoutProps<'/[locale]'>): Promise<Metadata> =>
  buildRootMetadata(await resolveLocale(params));

export default async function LocaleLayout({
  children,
  params
}: LayoutProps<'/[locale]'>) {
  return <RootShell locale={await resolveLocale(params)}>{children}</RootShell>;
}
