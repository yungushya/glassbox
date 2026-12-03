import { FlexRender, type Header, type Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { Typography } from '@/components/ui';

import type { ORDER_TABLE_FEATURES } from '../constants/table';
import type { IOrderRow } from '../types/orderTable.types';

type TOrderTable = Table<typeof ORDER_TABLE_FEATURES, IOrderRow>;

type TOrderHeader = Header<typeof ORDER_TABLE_FEATURES, IOrderRow>;

interface IOrderTableGridProps {
  table: TOrderTable;
}

const SORT_ICONS = { asc: ArrowUp, desc: ArrowDown } as const;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

const NUMERIC_COLUMNS = ['budget'];

const SortHeader = ({ header }: { header: TOrderHeader }) => {
  const sorted = header.column.getIsSorted();
  const Icon = sorted ? SORT_ICONS[sorted] : ChevronsUpDown;

  if (!header.column.getCanSort()) {
    return <FlexRender header={header} />;
  }

  return (
    <button
      type='button'
      onClick={header.column.getToggleSortingHandler()}
      className={cn(
        '-mx-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-2 font-semibold text-text hover:text-accent-text',
        NUMERIC_COLUMNS.includes(header.column.id) && 'flex-row-reverse'
      )}
    >
      <FlexRender header={header} />

      <Icon
        aria-hidden='true'
        className={cn('size-4 shrink-0', !sorted && 'text-muted')}
      />
    </button>
  );
};

export const OrderTableGrid = ({ table }: IOrderTableGridProps) => {
  const { t } = useIntl();

  return (
    <div
      role='region'
      tabIndex={0}
      aria-label={t('orders.table.scrollLabel')}
      className='max-w-full min-w-0 overflow-x-auto rounded-md border border-border bg-raised'
    >
      <table className='w-full min-w-(--table-min) border-collapse text-left'>
        <caption className='sr-only'>{t('orders.table.caption')}</caption>

        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();

                return (
                  <th
                    key={header.id}
                    scope='col'
                    aria-sort={
                      header.column.getCanSort()
                        ? sorted
                          ? ARIA_SORT[sorted]
                          : 'none'
                        : undefined
                    }
                    className={cn(
                      'border-b border-border-strong bg-surface px-4 py-1 align-middle whitespace-nowrap',
                      NUMERIC_COLUMNS.includes(header.column.id) && 'text-right'
                    )}
                  >
                    <Typography
                      as='span'
                      variant='label'
                    >
                      <SortHeader header={header} />
                    </Typography>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className='border-b border-border last:border-b-0'
            >
              {row.getAllCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(
                    'px-4 py-3 align-middle text-body',
                    NUMERIC_COLUMNS.includes(cell.column.id) &&
                      'text-right tabular-nums'
                  )}
                >
                  <FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
