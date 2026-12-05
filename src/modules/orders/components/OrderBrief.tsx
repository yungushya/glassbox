import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

interface IOrderBriefProps {
  lead: TMessagePath;
  goal: TMessagePath;
  points: readonly TMessagePath[];
}

export const OrderBrief = ({ lead, goal, points }: IOrderBriefProps) => (
  <div className='grid gap-6'>
    <Typography variant='lead'>
      <IntlText path={lead} />
    </Typography>

    <div className='grid gap-2'>
      <Typography
        as='h2'
        variant='h3'
      >
        <IntlText path='orders.form.brief.goalTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path={goal} />
      </Typography>
    </div>

    <div className='grid gap-2'>
      <Typography
        as='h2'
        variant='h3'
      >
        <IntlText path='orders.form.brief.doneTitle' />
      </Typography>

      <ul className='m-0 grid max-w-(--measure) list-disc gap-2 pl-6 marker:text-accent-text'>
        {points.map((point) => (
          <li key={point}>
            <Typography
              as='span'
              variant='body'
            >
              <IntlText path={point} />
            </Typography>
          </li>
        ))}
      </ul>
    </div>
  </div>
);
