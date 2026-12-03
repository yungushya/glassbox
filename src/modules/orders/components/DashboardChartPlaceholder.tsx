import { useIntl } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { DASHBOARD_CHART_HEIGHT } from '../constants/dashboard';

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
