import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { DEFAULT_TIME_ZONE } from '@/constants/intl';

import { getDictionary } from './helpers/getDictionary';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await getDictionary(locale),
    timeZone: DEFAULT_TIME_ZONE
  };
});
