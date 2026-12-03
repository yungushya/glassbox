import { useIntl } from '@/contexts/intl';

import { Typography } from '@/components/ui';

export const DashboardChartPlaceholder = () => {
  const { t } = useIntl();

  return (
    <div
      role='status'
      className='grid h-72 place-content-center rounded-sm border border-dashed border-border-strong'
    >
      <Typography variant='caption'>
        {t('orders.dashboard.charts.loading')}
      </Typography>
    </div>
  );
};
