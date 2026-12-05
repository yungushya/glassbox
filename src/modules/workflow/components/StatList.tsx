import { IntlText, useIntl } from '@/contexts/intl';

import { formatMoscowDateTime } from '@/lib/formatDateTime';

import type { TStatKey } from '@/modules/workflow/constants/workflow';
import { useStatList } from '@/modules/workflow/hooks/useStatList';
import type {
  ICommitSummary,
  IWorkflowStats
} from '@/modules/workflow/types/workflow.types';

import { Typography } from '@/components/ui';

interface IStatListProps {
  stats: IWorkflowStats;
  keys: readonly TStatKey[];
  period?: ICommitSummary;
}

export const StatList = ({ stats, keys, period }: IStatListProps) => {
  const { locale } = useIntl();
  const items = useStatList(stats, keys);

  return (
    <dl className='m-0 grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-x-6 gap-y-6'>
      {items.map((item) => (
        <div
          key={item.key}
          data-reveal-target
          data-stat={item.key}
          className='grid content-start gap-1 border-t border-border-strong pt-4'
        >
          <Typography
            as='dt'
            variant='caption'
          >
            <IntlText path={item.label} />
          </Typography>

          <Typography
            as='dd'
            variant='h2'
            className='tabular-nums'
          >
            {item.value}
          </Typography>

          {item.key === 'time' && period && period.total > 0 ? (
            <Typography
              as='dd'
              variant='caption'
              data-stat-period
            >
              <IntlText
                path='workflow.stats.period.range'
                values={{
                  from:
                    formatMoscowDateTime(period.firstTime ?? '', locale) ?? '',
                  to: formatMoscowDateTime(period.lastTime ?? '', locale) ?? ''
                }}
              />

              <br />

              <IntlText
                path='workflow.stats.period.days'
                values={{ count: period.activeDays }}
              />
            </Typography>
          ) : null}
        </div>
      ))}
    </dl>
  );
};
