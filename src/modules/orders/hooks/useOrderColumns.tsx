import { createColumnHelper } from '@tanstack/react-table';

import { useIntl } from '@/contexts/intl';

import type { ORDER_TABLE_FEATURES } from '@/modules/orders/constants/table';
import { formatBudget, formatDue } from '@/modules/orders/lib/formatOrder';
import type { IOrderRow } from '@/modules/orders/types/orderTable.types';

import { StatusBadge } from '@/components/ui';

const columnHelper = createColumnHelper<
  typeof ORDER_TABLE_FEATURES,
  IOrderRow
>();

export const useOrderColumns = () => {
  const { t, locale } = useIntl();

  return columnHelper.columns([
    columnHelper.accessor('id', {
      header: t('orders.table.columns.id'),
      cell: (info) => t('orders.table.number', { id: info.getValue() })
    }),
    columnHelper.accessor('client', {
      header: t('orders.table.columns.client')
    }),
    columnHelper.accessor('topic', {
      header: t('orders.table.columns.topic'),
      enableSorting: false,
      cell: (info) => t(`orders.form.topics.${info.getValue()}`)
    }),
    columnHelper.accessor('status', {
      header: t('orders.table.columns.status'),
      cell: (info) => (
        <StatusBadge
          status={info.getValue()}
          className='whitespace-nowrap'
          label={t(`orders.table.status.${info.getValue()}`)}
        />
      )
    }),
    columnHelper.accessor('due', {
      header: t('orders.table.columns.due'),
      cell: (info) => formatDue(info.getValue(), locale)
    }),
    columnHelper.accessor('budget', {
      header: t('orders.table.columns.budget'),
      cell: (info) => formatBudget(info.getValue(), locale)
    })
  ]);
};
