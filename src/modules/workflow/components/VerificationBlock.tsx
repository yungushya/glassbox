import { BulletList } from '@/modules/workflow/components/BulletList';
import { CountList } from '@/modules/workflow/components/CountList';
import { VERIFICATION_ITEMS } from '@/modules/workflow/constants/workflow';
import type { IWorkflowStats } from '@/modules/workflow/types/workflow.types';

interface IVerificationBlockProps {
  stats: IWorkflowStats;
}

export const VerificationBlock = ({ stats }: IVerificationBlockProps) => (
  <div className='grid gap-8'>
    <BulletList items={VERIFICATION_ITEMS} />

    <CountList
      title='workflow.verification.numbersTitle'
      name='verification'
      items={[
        {
          key: 'checks',
          label: 'workflow.verification.numbers.checks',
          value: stats.checks
        },
        {
          key: 'fixed',
          label: 'workflow.verification.numbers.fixed',
          value: stats.reviews['fixed-after-review']
        },
        {
          key: 'accepted',
          label: 'workflow.verification.numbers.accepted',
          value: stats.reviews.accepted
        }
      ]}
    />
  </div>
);
