'use client';

import { SearchX } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { OrderTableControls } from '@/modules/orders/components/OrderTableControls';
import { OrderTableGrid } from '@/modules/orders/components/OrderTableGrid';
import { OrderTablePager } from '@/modules/orders/components/OrderTablePager';
import { useOrderTable } from '@/modules/orders/hooks/useOrderTable';

import { Button, Card, Typography } from '@/components/ui';

export const OrderTable = () => {
  const { t } = useIntl();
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
    onPageChange
  } = useOrderTable();

  return (
    <div
      className='grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6'
      data-testid='order-table'
    >
      <OrderTableControls
        state={state}
        hasFilters={hasFilters}
        onQueryChange={onQueryChange}
        onStatusChange={onStatusChange}
        onTopicChange={onTopicChange}
        onReset={onReset}
      />

      <Typography
        variant='label'
        role='status'
        data-testid='order-table-results'
        className='w-fit rounded-pill frame-control border-border-strong bg-accent-fill px-4 py-1 font-heading text-caption text-on-accent-fill'
      >
        {resultsText}
      </Typography>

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
          <OrderTableGrid table={table} />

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
