import { IntlText } from '@/contexts/intl';

import type { IUsageStats } from '@/types/usage.types';

import { INTEGRATIONS_USED, UNUSED_INTEGRATIONS } from '@/data/tooling';

import { Typography } from '@/components/ui';

import { BulletList } from './BulletList';

interface IIntegrationsListProps {
  usage: IUsageStats | null;
}

const CALLS = {
  context7: 'context7',
  playwright: 'playwright',
  webSearch: 'webSearch'
} as const;

export const IntegrationsList = ({ usage }: IIntegrationsListProps) => (
  <div className='grid gap-8'>
    <div className='grid gap-3'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.integrations.usedTitle' />
      </Typography>

      <ul
        data-integrations
        className='m-0 grid list-none gap-6 p-0 md:grid-cols-3'
      >
        {INTEGRATIONS_USED.map((item) => (
          <li
            key={item.id}
            data-reveal-target
            data-integration={item.id}
            className='grid content-start gap-2 border-t border-border pt-4'
          >
            <Typography variant='eyebrow'>
              <IntlText path={`workflow.integrations.kinds.${item.kind}`} />
            </Typography>

            <Typography
              as='span'
              variant='label'
            >
              {item.name}
            </Typography>

            <Typography variant='body'>
              <IntlText path={item.purpose} />
            </Typography>

            {usage ? (
              <Typography variant='caption'>
                <IntlText
                  path='workflow.integrations.callsLine'
                  values={{ calls: usage.toolCalls[CALLS[item.id]] }}
                />
              </Typography>
            ) : null}
          </li>
        ))}
      </ul>
    </div>

    <div className='grid gap-3'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.integrations.unusedTitle' />
      </Typography>

      <BulletList items={UNUSED_INTEGRATIONS} />
    </div>
  </div>
);
