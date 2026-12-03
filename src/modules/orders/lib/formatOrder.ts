const DATE_FORMAT = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});

const BUDGET_FORMAT = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0
});

export const formatDue = (iso: string) => DATE_FORMAT.format(new Date(iso));

export const formatBudget = (value: number) => BUDGET_FORMAT.format(value);
