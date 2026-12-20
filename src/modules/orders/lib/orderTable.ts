import type { TLocale } from '@/types/intl';

import { ORDER_STATUSES } from '@/modules/orders/constants/table';
import type { TOrderTopic } from '@/modules/orders/types/order.types';
import type {
  IOrderRow,
  IOrderSort,
  IOrderTableState,
  IOrderTableView
} from '@/modules/orders/types/orderTable.types';

export const normalizeQuery = (value: string) =>
  value
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replaceAll('№', ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const matchesQuery = (row: IOrderRow, query: string) => {
  const words = normalizeQuery(query).split(' ').filter(Boolean);

  if (words.length === 0) return true;

  const haystack = normalizeQuery(`${row.id} ${row.client}`);

  return words.every((word) => haystack.includes(word));
};

export const filterRows = (
  rows: readonly IOrderRow[],
  state: Pick<IOrderTableState, 'query' | 'status' | 'topic'>
) =>
  rows.filter(
    (row) =>
      matchesQuery(row, state.query) &&
      (state.status === 'all' || row.status === state.status) &&
      (state.topic === 'all' || row.topic === state.topic)
  );

type TTopicLabel = (topic: TOrderTopic) => string;

const keepTopic: TTopicLabel = (topic) => topic;

const compareByKey = (
  a: IOrderRow,
  b: IOrderRow,
  key: IOrderSort['key'],
  locale: TLocale,
  getTopicLabel: TTopicLabel
) => {
  switch (key) {
    case 'client':
      return a.client.localeCompare(b.client, locale);
    case 'topic':
      return getTopicLabel(a.topic).localeCompare(
        getTopicLabel(b.topic),
        locale
      );
    case 'status':
      return (
        ORDER_STATUSES.indexOf(a.status) - ORDER_STATUSES.indexOf(b.status)
      );
    case 'due':
      return a.due.localeCompare(b.due);
    case 'budget':
      return a.budget - b.budget;
    case 'id':
      return a.id - b.id;
  }
};

export const sortRows = (
  rows: readonly IOrderRow[],
  sort: IOrderSort,
  locale: TLocale = 'ru',
  getTopicLabel: TTopicLabel = keepTopic
) => {
  const sign = sort.direction === 'asc' ? 1 : -1;

  return [...rows].sort(
    (a, b) =>
      compareByKey(a, b, sort.key, locale, getTopicLabel) * sign || a.id - b.id
  );
};

export const paginateRows = (
  rows: readonly IOrderRow[],
  page: number,
  pageSize: number
) => {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);
  const start = (current - 1) * pageSize;

  return {
    rows: rows.slice(start, start + pageSize),
    page: current,
    pageCount
  };
};

export const getOrderTableView = (
  rows: readonly IOrderRow[],
  state: IOrderTableState,
  pageSize: number,
  locale: TLocale = 'ru',
  getTopicLabel: TTopicLabel = keepTopic
): IOrderTableView => {
  const filtered = filterRows(rows, state);
  const sorted = sortRows(filtered, state.sort, locale, getTopicLabel);

  return {
    ...paginateRows(sorted, state.page, pageSize),
    total: sorted.length
  };
};

export const hasActiveFilters = (state: IOrderTableState) =>
  normalizeQuery(state.query) !== '' ||
  state.status !== 'all' ||
  state.topic !== 'all';
