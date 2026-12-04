import { IntlText } from '@/contexts/intl';

import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { CommitTimeline, type ICommit } from '@/modules/timeline';
import {
  type IWorkflowStats,
  PROOF_STAT_KEYS,
  StatList
} from '@/modules/workflow';

import { Section } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

const PROOF_NOTES = [
  'landing.proof.notes.mistakes',
  'landing.proof.notes.owner',
  'landing.proof.notes.time',
  'landing.proof.notes.build'
] as const;

interface IProofSectionProps {
  id: string;
  isActive: boolean;
  stats: IWorkflowStats;
  commits: readonly ICommit[];
}

export const ProofSection = ({
  id,
  isActive,
  stats,
  commits
}: IProofSectionProps) => (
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

      <div className='max-w-(--measure)'>
        <StatList
          stats={stats}
          keys={PROOF_STAT_KEYS}
        />
      </div>

      <ul className='m-0 grid max-w-(--measure) list-disc gap-2 pl-6 marker:text-accent-text'>
        {PROOF_NOTES.map((note) => (
          <li key={note}>
            <Typography
              as='span'
              variant='body'
            >
              <IntlText path={note} />
            </Typography>
          </li>
        ))}
      </ul>

      <div className='grid max-w-(--measure) min-w-0 gap-4'>
        <Typography variant='body'>
          <IntlText path='timeline.compactLead' />
        </Typography>

        <CommitTimeline
          commits={commits}
          scale='compact'
        />
      </div>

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
