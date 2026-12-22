import { DASHBOARD_CHANNELS } from '@/modules/orders/constants/dashboard';
import { ORDER_TOPICS } from '@/modules/orders/constants/form';
import type { IDashboardDay } from '@/modules/orders/types/dashboard.types';

const DAYS_COUNT = 180;
const LAST_DATE = Date.UTC(2026, 10, 30);
const DAY_MS = 86_400_000;

const WEEKDAY_FACTOR = [0.7, 1.05, 1.1, 1.08, 1.04, 0.95, 0.72] as const;
const CHANNEL_WEIGHTS = [0.41, 0.27, 0.19, 0.13] as const;
const TOPIC_WEIGHTS = [0.38, 0.24, 0.27, 0.11] as const;

interface IBump {
  ago: number;
  width: number;
  amount: number;
}

const VISIT_BUMPS: readonly IBump[] = [
  { ago: 165, width: 8, amount: 0.6 },
  { ago: 140, width: 12, amount: -0.35 },
  { ago: 110, width: 10, amount: 0.5 },
  { ago: 78, width: 9, amount: -0.4 },
  { ago: 62, width: 7, amount: 0.55 },
  { ago: 48, width: 6, amount: -0.35 },
  { ago: 38, width: 5, amount: 0.7 },
  { ago: 25, width: 4, amount: -0.45 },
  { ago: 14, width: 5, amount: 0.9 },
  { ago: 5, width: 2.5, amount: -0.4 },
  { ago: 1, width: 1.5, amount: 0.5 }
];

const CHANNEL_BUMPS: readonly (readonly IBump[])[] = [
  [
    { ago: 14, width: 7, amount: -0.35 },
    { ago: 62, width: 9, amount: -0.3 }
  ],
  [{ ago: 3, width: 3, amount: 1.4 }],
  [
    { ago: 14, width: 6, amount: 1.1 },
    { ago: 62, width: 8, amount: 0.9 }
  ],
  [
    { ago: 38, width: 4, amount: 1.4 },
    { ago: 6, width: 2.5, amount: 0.8 }
  ]
];

const TOPIC_BUMPS: readonly (readonly IBump[])[] = [
  [{ ago: 20, width: 8, amount: -0.3 }],
  [
    { ago: 5, width: 3, amount: 1.6 },
    { ago: 50, width: 8, amount: 0.5 }
  ],
  [{ ago: 30, width: 9, amount: 0.7 }],
  [{ ago: 12, width: 4, amount: 1.2 }]
];

const bump = (ago: number, item: IBump) =>
  item.amount * Math.exp(-(((ago - item.ago) / item.width) ** 2));

const swing = (ago: number, items: readonly IBump[]) =>
  Math.max(0.2, 1 + items.reduce((sum, item) => sum + bump(ago, item), 0));

const modulate = (
  ago: number,
  weights: readonly number[],
  bumps: readonly (readonly IBump[])[]
) => weights.map((weight, index) => weight * swing(ago, bumps[index] ?? []));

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
  const ago = DAYS_COUNT - 1 - index;
  const trend = 1 + index * 0.0015;
  const wave = swing(ago, VISIT_BUMPS);
  const conversion =
    0.034 + 0.008 * Math.sin(index / 14) + (noise(index, 2) - 0.5) * 0.01;

  const visits = Math.round(
    330 * trend * wave * weekday + (noise(index, 1) - 0.5) * 60
  );
  const orders = Math.max(1, Math.round(visits * conversion));
  const check = 36000 + (noise(index, 3) - 0.5) * 14000 + index * 40;
  const revenue = Math.round((orders * check) / 100) * 100;

  return {
    date: date.toISOString().slice(0, 10),
    visits,
    orders,
    revenue,
    channels: toRecord(
      DASHBOARD_CHANNELS,
      split(visits, modulate(ago, CHANNEL_WEIGHTS, CHANNEL_BUMPS))
    ),
    topics: toRecord(
      ORDER_TOPICS,
      split(orders, modulate(ago, TOPIC_WEIGHTS, TOPIC_BUMPS))
    )
  };
};

export const DASHBOARD_DAYS: readonly IDashboardDay[] = Array.from(
  { length: DAYS_COUNT },
  (_, index) => buildDay(index)
);
