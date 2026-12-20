import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { IconButton, Typography } from '@/components/ui';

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
      className='flex items-center justify-start gap-2.5 min-[440px]:gap-5'
    >
      <IconButton
        aria-label={t('orders.table.pager.prev')}
        title={t('orders.table.pager.prev')}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft
          aria-hidden='true'
          strokeWidth={3}
          className='size-5'
        />
      </IconButton>

      <Typography
        variant='label'
        aria-hidden='true'
      >
        {t('orders.table.pager.current', { page, pages: pageCount })}
      </Typography>

      <IconButton
        aria-label={t('orders.table.pager.next')}
        title={t('orders.table.pager.next')}
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight
          aria-hidden='true'
          strokeWidth={3}
          className='size-5'
        />
      </IconButton>
    </nav>
  );
};
