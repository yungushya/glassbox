'use client';

import { type MouseEvent, useRef, useState } from 'react';

import { RotateCcw } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';
import { MORPH_CIRCLE, MORPH_STAR, MORPH_TRIANGLE } from '@/lib/morphShapes';

import { OrderTableControls } from '@/modules/orders/components/OrderTableControls';
import { OrderTableGrid } from '@/modules/orders/components/OrderTableGrid';
import { OrderTablePager } from '@/modules/orders/components/OrderTablePager';
import { useOrderTable } from '@/modules/orders/hooks/useOrderTable';

import { Button, Card, MorphShape, Typography } from '@/components/ui';

const EMPTY_MORPH_SHAPES = [MORPH_CIRCLE, MORPH_STAR, MORPH_TRIANGLE] as const;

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

  const [isResetAnnounced, setIsResetAnnounced] = useState(false);

  const onResetClick = (event: MouseEvent<HTMLButtonElement>) => {
    const isKeyboard = event.detail === 0;

    if (isKeyboard) {
      rootRef.current
        ?.querySelector<HTMLElement>('[data-testid="order-table-results"]')
        ?.focus();
    }

    setIsResetAnnounced(true);
    onReset();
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
          tabIndex={-1}
          className='inline-flex min-h-11 w-fit items-center rounded-pill frame-control border-border-strong bg-accent-fill px-4 py-1 font-heading text-caption text-on-accent-fill outline-none'
        >
          {resultsText}
        </Typography>

        <span
          role='status'
          className='sr-only'
        >
          {isResetAnnounced && !hasFilters ? t('orders.table.resetDone') : ''}
        </span>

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
          <MorphShape
            isLoop
            shapes={EMPTY_MORPH_SHAPES}
            className='w-40'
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
