import type { TLocale } from '@/types/intl';

import type ru from '@/messages/ru.json';

import 'server-only';

export const getDictionary = async (locale: TLocale) => {
  const dictionary = await import(`@/messages/${locale}.json`);

  return dictionary.default as typeof ru;
};
