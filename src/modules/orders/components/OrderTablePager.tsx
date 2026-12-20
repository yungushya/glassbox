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
      className='flex flex-wrap items-center justify-start gap-x-2.5 gap-y-2 min-[440px]:gap-x-5'
    >
      <Button
        variant='secondary'
        size='compact'
        data-magnet={undefined}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className='[&_[data-button-face]]:px-2.5 min-[440px]:[&_[data-button-face]]:px-6'
      >
        {t('orders.table.pager.prev')}
      </Button>

      <Typography
        variant='label'
        aria-hidden='true'
        className='max-[359px]:order-first max-[359px]:basis-full'
      >
        {t('orders.table.pager.current', { page, pages: pageCount })}
      </Typography>

      <Button
        variant='secondary'
        size='compact'
        data-magnet={undefined}
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className='[&_[data-button-face]]:px-2.5 min-[440px]:[&_[data-button-face]]:px-6'
      >
        {t('orders.table.pager.next')}
      </Button>
    </nav>
  );
};
