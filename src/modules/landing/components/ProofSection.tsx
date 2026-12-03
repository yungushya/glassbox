import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  type IWorkflowStats,
  PROOF_STAT_KEYS,
  StatList
} from '@/modules/workflow';

import { Section } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

interface IProofSectionProps {
  id: string;
  isActive: boolean;
  stats: IWorkflowStats;
}

export const ProofSection = ({ id, isActive, stats }: IProofSectionProps) => (
  <XRayBlock id={XRAY_IDS.landingProof}>
    <Section
      id={id}
      mark={3}
      title='landing.proof.title'
      isActive={isActive}
    >
      <Typography variant='lead'>
        <IntlText path='landing.proof.lead' />
      </Typography>

      <StatList
        stats={stats}
        keys={PROOF_STAT_KEYS}
      />

      <div className='flex flex-wrap gap-3'>
        <ButtonLink href={ROUTES.workflow}>
          <IntlText path='landing.proof.link' />
        </ButtonLink>

        <ButtonLink
          href={ROUTES.orders}
          variant='ghost'
        >
          <IntlText path='landing.proof.orders' />
        </ButtonLink>
      </div>
    </Section>
  </XRayBlock>
);
