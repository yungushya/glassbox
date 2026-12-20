'use client';

import { useRef } from 'react';

import { RotateCcw, SearchX } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { OrderTableControls } from '@/modules/orders/components/OrderTableControls';
import { OrderTableGrid } from '@/modules/orders/components/OrderTableGrid';
import { OrderTablePager } from '@/modules/orders/components/OrderTablePager';
import { useOrderTable } from '@/modules/orders/hooks/useOrderTable';

import { Button, Card, Typography } from '@/components/ui';

export const OrderTable = () => {
  const { t } = useIntl();
  const rootRef = useRef<HTMLDivElement>(null);
  const {
    table,
    state,
    view,
    hasFilters,
    resultsText,
    onQueryChange,
    onStatusChange,
    onTopicChange,
    onReset,
    onSortChange,
    onPageChange
  } = useOrderTable();

  const onResetClick = () => {
    onReset();
    rootRef.current
      ?.querySelector<HTMLInputElement>('input[type="search"]')
      ?.focus();
  };

  return (
    <div
      ref={rootRef}
      className='grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6'
      data-testid='order-table'
    >
      <OrderTableControls
        state={state}
        onQueryChange={onQueryChange}
        onStatusChange={onStatusChange}
        onTopicChange={onTopicChange}
      />

      <div className='flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2'>
        <Typography
          variant='label'
          role='status'
          data-testid='order-table-results'
          className='inline-flex min-h-11 w-fit items-center rounded-pill frame-control border-border-strong bg-accent-fill px-4 py-1 font-heading text-caption text-on-accent-fill'
        >
          {resultsText}
        </Typography>

        <Button
          variant='ink'
          size='compact'
          data-magnet={undefined}
          inert={!hasFilters}
          aria-label={t('orders.table.reset')}
          onClick={onResetClick}
          className={cn(
            'transition-swap',
            !hasFilters && 'pointer-events-none opacity-0'
          )}
        >
          <RotateCcw
            aria-hidden='true'
            strokeWidth={3}
            className='size-4 text-accent-fill'
          />

          {t('orders.table.resetShort')}
        </Button>
      </div>

      {view.total === 0 ? (
        <Card
          aria-labelledby='order-table-empty-title'
          data-testid='order-table-empty'
          className='justify-items-start gap-4'
        >
          <SearchX
            aria-hidden='true'
            className='size-8 text-accent-text'
          />

          <Typography
            as='h3'
            variant='h3'
            id='order-table-empty-title'
          >
            {t('orders.table.empty.title')}
          </Typography>

          <Typography variant='body'>{t('orders.table.empty.text')}</Typography>

          <Button
            variant='secondary'
            onClick={onReset}
          >
            {t('orders.table.reset')}
          </Button>
        </Card>
      ) : (
        <>
          <OrderTableGrid
            table={table}
            sort={state.sort}
            onSortChange={onSortChange}
          />

          <OrderTablePager
            page={view.page}
            pageCount={view.pageCount}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
};
