import { useIntl } from '@/contexts/intl';

import { splitDuration } from '@/modules/workflow/lib/formatDuration';

export const useFormatDuration = () => {
  const { t } = useIntl();

  return (totalMinutes: number) => {
    const { hours, minutes } = splitDuration(totalMinutes);

    if (hours === 0) return t('workflow.duration.minutes', { minutes });

    return t('workflow.duration.hoursMinutes', { hours, minutes });
  };
};
