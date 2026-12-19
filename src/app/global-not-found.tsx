import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';

import { routing } from '@/contexts/intl/routing';

import { THEME_COLORS } from '@/constants/site';

import { buildRootMetadata, NotFoundScreen, RootShell } from '@/screens';

const LOCALE_HEADER = 'x-next-intl-locale';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark }
  ]
};

export const generateMetadata = async (): Promise<Metadata> =>
  buildRootMetadata(await resolveLocale());

const resolveLocale = async () => {
  const value = (await headers()).get(LOCALE_HEADER);
  const found = routing.locales.find((locale) => locale === value);

  return found ?? routing.defaultLocale;
};

export default async function GlobalNotFound() {
  return (
    <RootShell locale={await resolveLocale()}>
      <NotFoundScreen />
    </RootShell>
  );
}
