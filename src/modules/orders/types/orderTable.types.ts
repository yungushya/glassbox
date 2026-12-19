import type {
  ORDER_SORT_DIRECTIONS,
  ORDER_SORT_KEYS,
  ORDER_STATUSES
} from '@/modules/orders/constants/table';
import type { TOrderTopic } from '@/modules/orders/types/order.types';

export type TOrderStatus = (typeof ORDER_STATUSES)[number];

export type TOrderSortKey = (typeof ORDER_SORT_KEYS)[number];

export type TOrderSortDirection = (typeof ORDER_SORT_DIRECTIONS)[number];

export interface IOrderRow {
  id: number;
  client: string;
  topic: TOrderTopic;
  status: TOrderStatus;
  due: string;
  budget: number;
}

export interface IOrderSort {
  key: TOrderSortKey;
  direction: TOrderSortDirection;
}

export interface IOrderTableState {
  query: string;
  status: TOrderStatus | 'all';
  topic: TOrderTopic | 'all';
  sort: IOrderSort;
  page: number;
}

export interface IOrderTableView {
  rows: readonly IOrderRow[];
  total: number;
  page: number;
  pageCount: number;
}
