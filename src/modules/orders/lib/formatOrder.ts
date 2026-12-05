import type { TLocale } from '@/types/intl';

import { INTL_TAGS } from '@/constants/intl';

const createFormats = (locale: TLocale) => {
  const tag = INTL_TAGS[locale];
  const date = new Intl.DateTimeFormat(tag, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const budget = new Intl.NumberFormat(tag, {
    style: 'currency',
    currency: 'RUB',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0
  });

  return { date, budget };
};

const cache = new Map<TLocale, ReturnType<typeof createFormats>>();

const getFormats = (locale: TLocale) => {
  const cached = cache.get(locale);

  if (cached) return cached;

  const created = createFormats(locale);

  cache.set(locale, created);

  return created;
};

export const formatDue = (iso: string, locale: TLocale = 'ru') =>
  getFormats(locale).date.format(new Date(iso));

export const formatBudget = (value: number, locale: TLocale = 'ru') =>
  getFormats(locale).budget.format(value);
