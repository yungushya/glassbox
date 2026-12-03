import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { ORDER_BRIEF_POINTS } from '../constants/list';

export const OrderBrief = () => (
  <div className='grid gap-6'>
    <Typography variant='lead'>
      <IntlText path='orders.form.lead' />
    </Typography>

    <div className='grid gap-2'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='orders.form.brief.goalTitle' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='orders.form.brief.goal' />
      </Typography>
    </div>

    <div className='grid gap-2'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='orders.form.brief.doneTitle' />
      </Typography>

      <ul className='m-0 grid max-w-(--measure) list-disc gap-2 pl-6 marker:text-accent-text'>
        {ORDER_BRIEF_POINTS.map((point) => (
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
