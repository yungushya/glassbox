import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { JOURNAL_RULES } from '../constants/workflow';

export const RuleList = () => (
  <div className='grid gap-6'>
    <ul className='m-0 grid max-w-(--measure) list-disc gap-3 pl-6 marker:text-accent-text'>
      {JOURNAL_RULES.map((rule) => (
        <li
          key={rule}
          data-reveal-target
        >
          <Typography
            as='span'
            variant='body'
          >
            <IntlText path={rule} />
          </Typography>
        </li>
      ))}
    </ul>

    <Typography
      variant='caption'
      tone='muted'
      className='max-w-(--measure)'
    >
      <IntlText path='workflow.rules.displayNote' />
    </Typography>
  </div>
);
