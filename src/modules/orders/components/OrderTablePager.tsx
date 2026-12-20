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
      className='flex flex-wrap items-center justify-between gap-4'
    >
      <Typography
        variant='label'
        aria-hidden='true'
        className='font-heading text-caption'
      >
        {t('orders.table.pager.current', { page, pages: pageCount })}
      </Typography>

      <div className='flex gap-3'>
        <Button
          variant='secondary'
          size='compact'
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft
            aria-hidden='true'
            className='size-5'
          />

          {t('orders.table.pager.prev')}
        </Button>

        <Button
          variant='secondary'
          size='compact'
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          {t('orders.table.pager.next')}

          <ChevronRight
            aria-hidden='true'
            className='size-5'
          />
        </Button>
      </div>
    </nav>
  );
};
