import { useIntl } from '@/contexts/intl';

import { getDashboardFormat } from '../lib/dashboardFormat';

export const useDashboardFormat = () => {
  const { locale } = useIntl();

  return getDashboardFormat(locale);
};
