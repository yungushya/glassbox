const COUNT_FORMAT = new Intl.NumberFormat('ru-RU');

const REVENUE_FORMAT = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0
});

const SHARE_FORMAT = new Intl.NumberFormat('ru-RU', {
  style: 'percent',
  maximumFractionDigits: 1
});

const CONVERSION_FORMAT = new Intl.NumberFormat('ru-RU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export type TDeltaTrend = 'up' | 'down' | 'flat' | 'none';

const FLAT_LIMIT = 0.0005;

export const formatCount = (value: number) => COUNT_FORMAT.format(value);

export const formatRevenue = (value: number) => REVENUE_FORMAT.format(value);

export const formatShare = (value: number) => SHARE_FORMAT.format(value);

export const formatConversion = (value: number) =>
  CONVERSION_FORMAT.format(value);

export const getDeltaTrend = (delta: number | null): TDeltaTrend => {
  if (delta === null) return 'none';
  if (Math.abs(delta) < FLAT_LIMIT) return 'flat';

  return delta > 0 ? 'up' : 'down';
};

export const formatDeltaSize = (delta: number) =>
  SHARE_FORMAT.format(Math.abs(delta));
