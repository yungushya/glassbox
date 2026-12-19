import type { SortingState, Updater } from '@tanstack/react-table';
import { useTable } from '@tanstack/react-table';

import { useIntl } from '@/contexts/intl';

import { replaceUrlSearch, useUrlSearch } from '@/hooks/useUrlSearch';

import { getOrderRows } from '@/data/orders';

import {
  ORDER_PAGE_SIZE,
  ORDER_SORT_KEYS,
  ORDER_TABLE_DEFAULT,
  ORDER_TABLE_FEATURES
} from '@/modules/orders/constants/table';
import { useOrderColumns } from '@/modules/orders/hooks/useOrderColumns';
import {
  getOrderTableView,
  hasActiveFilters
} from '@/modules/orders/lib/orderTable';
import {
  parseOrderTableState,
  serializeOrderTableState
} from '@/modules/orders/lib/orderTableUrl';
import type {
  IOrderRow,
  IOrderTableState,
  TOrderSortKey
} from '@/modules/orders/types/orderTable.types';

const isSortKey = (value: string): value is TOrderSortKey =>
  ORDER_SORT_KEYS.some((key) => key === value);

export const useOrderTable = () => {
  const { t, locale } = useIntl();
  const search = useUrlSearch();
  const state = parseOrderTableState(search);
  const view = getOrderTableView(
    getOrderRows(locale),
    state,
    ORDER_PAGE_SIZE,
    locale
  );
  const columns = useOrderColumns();

  const sorting: SortingState = [
    { id: state.sort.key, desc: state.sort.direction === 'desc' }
  ];

  const commit = (patch: Partial<IOrderTableState>) => {
    replaceUrlSearch(serializeOrderTableState({ ...state, ...patch }));
  };

  const onSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater;
    const first = next[0];

    if (!first || !isSortKey(first.id)) return;

    commit({
      sort: { key: first.id, direction: first.desc ? 'desc' : 'asc' },
      page: 1
    });
  };

  const table = useTable<typeof ORDER_TABLE_FEATURES, IOrderRow>({
    features: ORDER_TABLE_FEATURES,
    columns,
    data: [...view.rows],
    getRowId: (row) => String(row.id),
    state: { sorting },
    onSortingChange,
    manualSorting: true,
    enableSortingRemoval: false,
    enableMultiSort: false,
    sortDescFirst: false
  });

  return {
    table,
    state,
    view,
    hasFilters: hasActiveFilters(state),
    resultsText: t('orders.table.results', {
      count: view.total
    }),
    onQueryChange: (query: string) => commit({ query, page: 1 }),
    onStatusChange: (status: IOrderTableState['status']) =>
      commit({ status, page: 1 }),
    onTopicChange: (topic: IOrderTableState['topic']) =>
      commit({ topic, page: 1 }),
    onReset: () =>
      commit({
        query: ORDER_TABLE_DEFAULT.query,
        status: ORDER_TABLE_DEFAULT.status,
        topic: ORDER_TABLE_DEFAULT.topic,
        page: 1
      }),
    onPageChange: (page: number) => commit({ page })
  };
};
