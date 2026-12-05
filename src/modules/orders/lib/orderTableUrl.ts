import { ORDER_TOPICS } from '@/modules/orders/constants/form';
import {
  ORDER_SORT_DIRECTIONS,
  ORDER_SORT_KEYS,
  ORDER_STATUSES,
  ORDER_TABLE_DEFAULT,
  ORDER_TABLE_PARAMS
} from '@/modules/orders/constants/table';
import type { TOrderTopic } from '@/modules/orders/types/order.types';
import type {
  IOrderTableState,
  TOrderSortDirection,
  TOrderSortKey,
  TOrderStatus
} from '@/modules/orders/types/orderTable.types';

const pick = <T extends string>(
  list: readonly T[],
  value: string | null
): T | null => list.find((item) => item === value) ?? null;

export const parseOrderTableState = (search: string): IOrderTableState => {
  const params = new URLSearchParams(search);
  const page = Number(params.get(ORDER_TABLE_PARAMS.page));

  return {
    query: params.get(ORDER_TABLE_PARAMS.query) ?? ORDER_TABLE_DEFAULT.query,
    status:
      pick<TOrderStatus>(
        ORDER_STATUSES,
        params.get(ORDER_TABLE_PARAMS.status)
      ) ?? ORDER_TABLE_DEFAULT.status,
    topic:
      pick<TOrderTopic>(ORDER_TOPICS, params.get(ORDER_TABLE_PARAMS.topic)) ??
      ORDER_TABLE_DEFAULT.topic,
    sort: {
      key:
        pick<TOrderSortKey>(
          ORDER_SORT_KEYS,
          params.get(ORDER_TABLE_PARAMS.sortKey)
        ) ?? ORDER_TABLE_DEFAULT.sort.key,
      direction:
        pick<TOrderSortDirection>(
          ORDER_SORT_DIRECTIONS,
          params.get(ORDER_TABLE_PARAMS.sortDirection)
        ) ?? ORDER_TABLE_DEFAULT.sort.direction
    },
    page: Number.isInteger(page) && page > 1 ? page : 1
  };
};

export const serializeOrderTableState = (state: IOrderTableState) => {
  const params = new URLSearchParams();
  const isDefaultSort =
    state.sort.key === ORDER_TABLE_DEFAULT.sort.key &&
    state.sort.direction === ORDER_TABLE_DEFAULT.sort.direction;

  if (state.query) params.set(ORDER_TABLE_PARAMS.query, state.query);
  if (state.status !== 'all')
    params.set(ORDER_TABLE_PARAMS.status, state.status);
  if (state.topic !== 'all') params.set(ORDER_TABLE_PARAMS.topic, state.topic);

  if (!isDefaultSort) {
    params.set(ORDER_TABLE_PARAMS.sortKey, state.sort.key);
    params.set(ORDER_TABLE_PARAMS.sortDirection, state.sort.direction);
  }

  if (state.page > 1) params.set(ORDER_TABLE_PARAMS.page, String(state.page));

  const text = params.toString();

  return text ? `?${text}` : '';
};
