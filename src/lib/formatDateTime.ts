const LOCALE = 'ru-RU';
const TIME_ZONE = 'Europe/Moscow';
const ZONE_LABEL = 'МСК';
const MOSCOW_OFFSET = '+03:00';

const ISO_PATTERN =
  /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?/g;
const HAS_ZONE_PATTERN = /(?:Z|[+-]\d{2}:\d{2})$/;

const FORMAT = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

export interface IMoscowParts {
  date: string;
  time: string;
}

export function toDate(iso: string): Date | null {
  const value = HAS_ZONE_PATTERN.test(iso) ? iso : `${iso}${MOSCOW_OFFSET}`;
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function getMoscowParts(iso: string): IMoscowParts | null {
  const date = toDate(iso);

  if (!date) return null;

  const parts = Object.fromEntries(
    FORMAT.formatToParts(date).map((part) => [part.type, part.value])
  );

  return {
    date: `${parts['day']} ${parts['month']} ${parts['year']}`,
    time: `${parts['hour']}:${parts['minute']}`
  };
}

export function formatMoscowDateTime(iso: string): string | null {
  const parts = getMoscowParts(iso);

  if (!parts) return null;

  return `${parts.date}, ${parts.time} ${ZONE_LABEL}`;
}

export function replaceIsoDates(text: string): string {
  return text.replace(
    ISO_PATTERN,
    (match) => formatMoscowDateTime(match) ?? match
  );
}
