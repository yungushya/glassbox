import type { Metadata } from 'next';
import { headers } from 'next/headers';

import { routing } from '@/contexts/intl/routing';

import { buildRootMetadata, NotFoundScreen, RootShell } from '@/screens';

const LOCALE_HEADER = 'x-next-intl-locale';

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
