import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { PROCESS_STEPS } from '../constants/workflow';

export const ProcessList = () => (
  <ol className='m-0 grid list-none gap-6 p-0'>
    {PROCESS_STEPS.map((step, index) => (
      <li
        key={step.id}
        data-reveal-target
        className='grid max-w-(--measure) gap-2 border-t border-border pt-6'
      >
        <Typography variant='eyebrow'>{index + 1}</Typography>

        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path={step.title} />
        </Typography>

        <Typography variant='body'>
          <IntlText path={step.text} />
        </Typography>
      </li>
    ))}
  </ol>
);
