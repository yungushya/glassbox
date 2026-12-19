import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';
import { routing } from '@/contexts/intl/routing';

import { DEFAULT_TIME_ZONE } from '@/constants/intl';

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
