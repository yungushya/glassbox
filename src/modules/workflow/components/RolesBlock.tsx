import { IntlText } from '@/contexts/intl';

import { BulletList } from '@/modules/workflow/components/BulletList';
import { CountList } from '@/modules/workflow/components/CountList';
import {
  ROLE_AI_ITEMS,
  ROLE_OWNER_ITEMS
} from '@/modules/workflow/constants/workflow';
import type { IWorkflowStats } from '@/modules/workflow/types/workflow.types';

import { Typography } from '@/components/ui';

interface IRolesBlockProps {
  stats: IWorkflowStats;
}

export const RolesBlock = ({ stats }: IRolesBlockProps) => (
  <div className='grid gap-8'>
    <div className='grid gap-8 md:grid-cols-2'>
      <div className='grid content-start gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.roles.aiTitle' />
        </Typography>

        <BulletList items={ROLE_AI_ITEMS} />
      </div>

      <div className='grid content-start gap-3'>
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.roles.ownerTitle' />
        </Typography>

        <BulletList items={ROLE_OWNER_ITEMS} />
      </div>
    </div>

    <div className='grid gap-3'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.roles.distribution.title' />
      </Typography>

      <div className='grid gap-6 md:grid-cols-2'>
        <CountList
          title='workflow.roles.distribution.author'
          name='authors'
          items={[
            {
              key: 'ai',
              label: 'workflow.roles.distribution.authors.ai',
              value: stats.authors.ai
            },
            {
              key: 'human',
              label: 'workflow.roles.distribution.authors.human',
              value: stats.authors.human
            },
            {
              key: 'mixed',
              label: 'workflow.roles.distribution.authors.mixed',
              value: stats.authors.mixed
            }
          ]}
        />

        <CountList
          title='workflow.roles.distribution.review'
          name='reviews'
          items={[
            {
              key: 'accepted',
              label: 'workflow.roles.distribution.reviews.accepted',
              value: stats.reviews.accepted
            },
            {
              key: 'fixed-after-review',
              label: 'workflow.roles.distribution.reviews.fixed-after-review',
              value: stats.reviews['fixed-after-review']
            },
            {
              key: 'rewritten',
              label: 'workflow.roles.distribution.reviews.rewritten',
              value: stats.reviews.rewritten
            }
          ]}
        />
      </div>
    </div>
  </div>
);
