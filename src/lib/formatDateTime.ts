import type { TLocale } from '@/types/intl';

import { DEFAULT_LOCALE, INTL_TAGS } from '@/constants/intl';

const TIME_ZONE = 'Europe/Moscow';
const MOSCOW_OFFSET = '+03:00';

const ZONE_LABELS = {
  ru: 'МСК',
  en: 'MSK'
} as const satisfies Record<TLocale, string>;

const ISO_PATTERN =
  /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?/g;
const HAS_ZONE_PATTERN = /(?:Z|[+-]\d{2}:\d{2})$/;

const formats = new Map<TLocale, Intl.DateTimeFormat>();

const getFormat = (locale: TLocale) => {
  const cached = formats.get(locale);

  if (cached) return cached;

  const format = new Intl.DateTimeFormat(INTL_TAGS[locale], {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });

  formats.set(locale, format);

  return format;
};

export interface IMoscowParts {
  date: string;
  time: string;
}

export function toDate(iso: string): Date | null {
  const value = HAS_ZONE_PATTERN.test(iso) ? iso : `${iso}${MOSCOW_OFFSET}`;
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function getMoscowParts(
  iso: string,
  locale: TLocale = DEFAULT_LOCALE
): IMoscowParts | null {
  const date = toDate(iso);

  if (!date) return null;

  const parts = Object.fromEntries(
    getFormat(locale)
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${parts['day']} ${parts['month']} ${parts['year']}`,
    time: `${parts['hour']}:${parts['minute']}`
  };
}

export function getZoneLabel(locale: TLocale = DEFAULT_LOCALE): string {
  return ZONE_LABELS[locale];
}

export function formatMoscowDateTime(
  iso: string,
  locale: TLocale = DEFAULT_LOCALE
): string | null {
  const parts = getMoscowParts(iso, locale);

  if (!parts) return null;

  return `${parts.date}, ${parts.time} ${getZoneLabel(locale)}`;
}

export function replaceIsoDates(text: string): string {
  return text.replace(
    ISO_PATTERN,
    (match) => formatMoscowDateTime(match) ?? match
  );
}
