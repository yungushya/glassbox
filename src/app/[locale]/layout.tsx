import type { Metadata, Viewport } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';
import { routing } from '@/contexts/intl/routing';

import { THEME_COLORS } from '@/constants/site';

import { buildRootMetadata, RootShell } from '@/screens';

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark }
  ]
};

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
