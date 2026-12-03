import { rowSortingFeature, tableFeatures } from '@tanstack/react-table';

import type { IOrderTableState } from '../types/orderTable.types';

export const ORDER_STATUSES = ['new', 'progress', 'done'] as const;

export const ORDER_SORT_KEYS = [
  'id',
  'client',
  'status',
  'due',
  'budget'
] as const;

export const ORDER_SORT_DIRECTIONS = ['asc', 'desc'] as const;

export const ORDER_PAGE_SIZE = 10;

export const ORDER_TABLE_DEFAULT: IOrderTableState = {
  query: '',
  status: 'all',
  topic: 'all',
  sort: { key: 'id', direction: 'desc' },
  page: 1
};

export const ORDER_TABLE_PARAMS = {
  query: 'q',
  status: 'status',
  topic: 'topic',
  sortKey: 'sort',
  sortDirection: 'dir',
  page: 'page'
} as const;

export const ORDER_TABLE_FEATURES = tableFeatures({ rowSortingFeature });
