import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import { routing } from '@/contexts/intl/routing';

interface ILocaleParams {
  locale: string;
}

export const resolveLocale = async (params: Promise<ILocaleParams>) => {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  return locale;
};
