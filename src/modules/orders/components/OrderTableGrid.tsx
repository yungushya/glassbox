import { FlexRender, type Header, type Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import {
  ORDER_COLUMN_WIDTHS,
  type ORDER_TABLE_FEATURES
} from '@/modules/orders/constants/table';
import type { IOrderRow } from '@/modules/orders/types/orderTable.types';

import { Typography } from '@/components/ui';

type TOrderTable = Table<typeof ORDER_TABLE_FEATURES, IOrderRow>;

type TOrderHeader = Header<typeof ORDER_TABLE_FEATURES, IOrderRow>;

interface IOrderTableGridProps {
  table: TOrderTable;
}

const SORT_ICONS = { asc: ArrowUp, desc: ArrowDown } as const;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

const NUMERIC_COLUMNS = ['budget'];

const WRAPPING_COLUMNS = ['client'];

const getColumnWidth = (id: string) =>
  id in ORDER_COLUMN_WIDTHS
    ? ORDER_COLUMN_WIDTHS[id as keyof typeof ORDER_COLUMN_WIDTHS]
    : undefined;

const SortHeader = ({ header }: { header: TOrderHeader }) => {
  const sorted = header.column.getIsSorted();
  const Icon = sorted ? SORT_ICONS[sorted] : ChevronsUpDown;

  if (!header.column.getCanSort()) {
    return (
      <span className='inline-flex min-h-11 items-center'>
        <FlexRender header={header} />
      </span>
    );
  }

  return (
    <button
      type='button'
      onClick={header.column.getToggleSortingHandler()}
      className={cn(
        'group/sort -mx-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill px-2 font-semibold outline-bg transition-swap hover:bg-bg/15',
        sorted && 'text-accent-fill'
      )}
    >
      <FlexRender header={header} />

      <Icon
        aria-hidden='true'
        className={cn(
          'size-4 shrink-0 transition-swap',
          !sorted && 'opacity-60 group-hover/sort:opacity-100'
        )}
      />
    </button>
  );
};

const getAriaSort = (header: TOrderHeader) => {
  if (!header.column.getCanSort()) return undefined;

  const sorted = header.column.getIsSorted();

  return sorted ? ARIA_SORT[sorted] : 'none';
};

export const OrderTableGrid = ({ table }: IOrderTableGridProps) => {
  const { t } = useIntl();

  return (
    <div
      role='region'
      tabIndex={0}
      aria-label={t('orders.table.scrollLabel')}
      className='max-w-full min-w-0 overflow-x-auto rounded-lg frame-control border-border-strong bg-raised outline-offset-4'
    >
      <table className='w-full min-w-(--table-min) table-fixed border-collapse text-left'>
        <caption className='sr-only'>{t('orders.table.caption')}</caption>

        <colgroup>
          {table.getAllLeafColumns().map((column) => (
            <col
              key={column.id}
              className={getColumnWidth(column.id)}
            />
          ))}
        </colgroup>

        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th
                  key={header.id}
                  scope='col'
                  aria-sort={getAriaSort(header)}
                  className={cn(
                    'bg-text px-5 py-1 align-middle whitespace-nowrap text-bg',
                    NUMERIC_COLUMNS.includes(header.column.id) && 'text-right'
                  )}
                >
                  <Typography
                    as='span'
                    variant='label'
                    className='font-heading text-caption text-current'
                  >
                    <SortHeader header={header} />
                  </Typography>
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className='border-t-2 border-border transition-swap first:border-t-0 hover:bg-text/5'
            >
              {row.getAllCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(
                    'px-5 py-4 align-middle text-body',
                    cell.column.id === 'id' && 'font-heading font-bold',
                    cell.column.id === 'budget' && 'font-semibold',
                    !WRAPPING_COLUMNS.includes(cell.column.id) &&
                      'whitespace-nowrap',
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
