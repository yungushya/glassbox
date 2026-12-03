import { DASHBOARD_CHANNELS } from '@/modules/orders/constants/dashboard';
import { ORDER_TOPICS } from '@/modules/orders/constants/form';
import type { IDashboardDay } from '@/modules/orders/types/dashboard.types';

const DAYS_COUNT = 180;
const LAST_DATE = Date.UTC(2026, 10, 30);
const DAY_MS = 86_400_000;

const WEEKDAY_FACTOR = [0.7, 1.05, 1.1, 1.08, 1.04, 0.95, 0.72] as const;
const CHANNEL_WEIGHTS = [0.41, 0.27, 0.19, 0.13] as const;
const TOPIC_WEIGHTS = [0.38, 0.24, 0.27, 0.11] as const;

const noise = (index: number, salt: number) => {
  const raw = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;

  return raw - Math.floor(raw);
};

const split = (total: number, weights: readonly number[]) => {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map((weight) => (total * weight) / weightSum);
  const parts = exact.map((value) => Math.floor(value));
  let rest = total - parts.reduce((sum, part) => sum + part, 0);

  const order = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction);

  for (const { index } of order) {
    if (rest <= 0) break;

    parts[index] = (parts[index] ?? 0) + 1;
    rest -= 1;
  }

  return parts;
};

const toRecord = <TKey extends string>(
  keys: readonly TKey[],
  values: readonly number[]
) =>
  Object.fromEntries(
    keys.map((key, index) => [key, values[index] ?? 0])
  ) as Record<TKey, number>;

const buildDay = (index: number): IDashboardDay => {
  const time = LAST_DATE - (DAYS_COUNT - 1 - index) * DAY_MS;
  const date = new Date(time);
  const weekday = WEEKDAY_FACTOR[date.getUTCDay()] ?? 1;
  const trend = 1 + index * 0.0024;
  const wave = 1 + 0.12 * Math.sin(index / 5.5);

  const visits = Math.round(
    410 * trend * wave * weekday + (noise(index, 1) - 0.5) * 70
  );
  const orders = Math.max(
    1,
    Math.round(visits * (0.034 + (noise(index, 2) - 0.5) * 0.012))
  );
  const check = 36000 + (noise(index, 3) - 0.5) * 14000 + index * 40;
  const revenue = Math.round((orders * check) / 100) * 100;

  return {
    date: date.toISOString().slice(0, 10),
    visits,
    orders,
    revenue,
    channels: toRecord(DASHBOARD_CHANNELS, split(visits, CHANNEL_WEIGHTS)),
    topics: toRecord(ORDER_TOPICS, split(orders, TOPIC_WEIGHTS))
  };
};

export const DASHBOARD_DAYS: readonly IDashboardDay[] = Array.from(
  { length: DAYS_COUNT },
  (_, index) => buildDay(index)
);
