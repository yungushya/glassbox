import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import type { TStatKey } from '../constants/workflow';
import { useStatList } from '../hooks/useStatList';
import type { IWorkflowStats } from '../types/workflow.types';

interface IStatListProps {
  stats: IWorkflowStats;
  keys: readonly TStatKey[];
}

export const StatList = ({ stats, keys }: IStatListProps) => {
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
        </div>
      ))}
    </dl>
  );
};
