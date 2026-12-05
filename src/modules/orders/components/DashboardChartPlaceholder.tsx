import { useIntl } from '@/contexts/intl';

import { DASHBOARD_CHART_HEIGHT } from '@/modules/orders/constants/dashboard';

import { Typography } from '@/components/ui';

export const DashboardChartPlaceholder = () => {
  const { t } = useIntl();

  return (
    <div
      role='status'
      style={{ height: DASHBOARD_CHART_HEIGHT }}
      className='grid place-content-center rounded-sm border border-dashed border-border-strong'
    >
      <Typography variant='caption'>
        {t('orders.dashboard.charts.loading')}
      </Typography>
    </div>
  );
};
