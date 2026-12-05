import type { TLocale } from '@/types/intl';

import { INTL_TAGS } from '@/constants/intl';

export type TDeltaTrend = 'up' | 'down' | 'flat' | 'none';

const FLAT_LIMIT = 0.0005;

const createFormats = (locale: TLocale) => {
  const tag = INTL_TAGS[locale];
  const count = new Intl.NumberFormat(tag);
  const revenue = new Intl.NumberFormat(tag, {
    style: 'currency',
    currency: 'RUB',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0
  });
  const share = new Intl.NumberFormat(tag, {
    style: 'percent',
    maximumFractionDigits: 1
  });
  const conversion = new Intl.NumberFormat(tag, {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return {
    formatCount: (value: number) => count.format(value),
    formatRevenue: (value: number) => revenue.format(value),
    formatShare: (value: number) => share.format(value),
    formatConversion: (value: number) => conversion.format(value),
    formatDeltaSize: (delta: number) => share.format(Math.abs(delta))
  };
};

const cache = new Map<TLocale, ReturnType<typeof createFormats>>();

export const getDashboardFormat = (locale: TLocale) => {
  const cached = cache.get(locale);

  if (cached) return cached;

  const created = createFormats(locale);

  cache.set(locale, created);

  return created;
};

export const getDeltaTrend = (delta: number | null): TDeltaTrend => {
  if (delta === null) return 'none';
  if (Math.abs(delta) < FLAT_LIMIT) return 'flat';

  return delta > 0 ? 'up' : 'down';
};
