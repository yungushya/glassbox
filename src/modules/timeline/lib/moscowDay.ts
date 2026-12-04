import { toDate } from '@/lib/formatDateTime';

const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const MS_IN_MINUTE = 60 * 1000;

const toMoscowMs = (iso: string): number | null => {
  const date = toDate(iso);

  return date ? date.getTime() + MOSCOW_OFFSET_MS : null;
};

export const moscowDayStart = (iso: string): number | null => {
  const ms = toMoscowMs(iso);

  return ms === null ? null : Math.floor(ms / MS_IN_DAY) * MS_IN_DAY;
};

export const moscowDayKey = (iso: string): string | null => {
  const start = moscowDayStart(iso);

  return start === null ? null : new Date(start).toISOString().slice(0, 10);
};

export const moscowMinuteOfDay = (iso: string): number | null => {
  const ms = toMoscowMs(iso);

  if (ms === null) return null;

  return Math.floor(
    (ms - Math.floor(ms / MS_IN_DAY) * MS_IN_DAY) / MS_IN_MINUTE
  );
};

export const dayKeyToMs = (key: string): number =>
  Date.parse(`${key}T00:00:00Z`);

export const MOSCOW_MS_IN_DAY = MS_IN_DAY;
