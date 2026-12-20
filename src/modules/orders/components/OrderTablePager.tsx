import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { Button, Typography } from '@/components/ui';

interface IOrderTablePagerProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

export const OrderTablePager = ({
  page,
  pageCount,
  onPageChange
}: IOrderTablePagerProps) => {
  const { t } = useIntl();

  return (
    <nav
      aria-label={t('orders.table.pager.label')}
      className='grid grid-cols-2 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]'
    >
      <Button
        variant='secondary'
        size='compact'
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className='justify-self-start'
      >
        <ChevronLeft
          aria-hidden='true'
          className='size-5'
        />

        {t('orders.table.pager.prev')}
      </Button>

      <Typography
        variant='label'
        aria-hidden='true'
        className='order-first col-span-2 text-center sm:order-none sm:col-span-1'
      >
        {t('orders.table.pager.current', { page, pages: pageCount })}
      </Typography>

      <Button
        variant='secondary'
        size='compact'
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className='justify-self-end'
      >
        {t('orders.table.pager.next')}

        <ChevronRight
          aria-hidden='true'
          className='size-5'
        />
      </Button>
    </nav>
  );
};
