import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

interface IOrderBriefProps {
  lead: TMessagePath;
  goal: TMessagePath;
  points: readonly TMessagePath[];
}

const BRIEF_COLUMN =
  'grid content-start gap-3 border-l-(length:--border-width-control) border-accent pl-5';

export const OrderBrief = ({ lead, goal, points }: IOrderBriefProps) => (
  <div className='grid gap-[clamp(2rem,4vw,3rem)]'>
    <Typography
      variant='lead'
      className='max-w-[34rem]'
    >
      <IntlText path={lead} />
    </Typography>

    <div className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-[clamp(2rem,5vw,5rem)]'>
      <div className={BRIEF_COLUMN}>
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

      <div className={BRIEF_COLUMN}>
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
  </div>
);
