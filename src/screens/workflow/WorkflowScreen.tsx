'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  type IWorkflowStats,
  ProcessList,
  RuleList,
  StageTable,
  STAT_KEYS,
  StatList,
  ToolsList
} from '@/modules/workflow';

import { RouteMain, Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '../orders/hooks/useOrdersScreen';

const SECTION_IDS = [
  'workflow-stats',
  'workflow-process',
  'workflow-rules',
  'workflow-stages',
  'workflow-tools'
] as const;

interface IWorkflowScreenProps {
  stats: IWorkflowStats;
}

export const WorkflowScreen = ({ stats }: IWorkflowScreenProps) => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.workflowStats}>
          <Section
            id='workflow-stats'
            mark={1}
            title='workflow.title'
            titleVariant='h1'
            isActive={activeId === 'workflow-stats'}
            className='pt-16 md:pt-24'
          >
            <Typography variant='lead'>
              <IntlText path='workflow.lead' />
            </Typography>

            <StatList
              stats={stats}
              keys={STAT_KEYS}
            />

            <Typography
              variant='caption'
              className='max-w-(--measure)'
            >
              <IntlText path='workflow.stats.note' />
            </Typography>
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.workflowProcess}>
          <Section
            id='workflow-process'
            mark={2}
            title='workflow.process.title'
            isActive={activeId === 'workflow-process'}
          >
            <Typography variant='lead'>
              <IntlText path='workflow.process.lead' />
            </Typography>

            <ProcessList />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.workflowRules}>
          <Section
            id='workflow-rules'
            mark={3}
            title='workflow.rules.title'
            isActive={activeId === 'workflow-rules'}
          >
            <Typography variant='lead'>
              <IntlText path='workflow.rules.lead' />
            </Typography>

            <RuleList />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.workflowStages}>
          <Section
            id='workflow-stages'
            mark={4}
            title='workflow.stages.title'
            isActive={activeId === 'workflow-stages'}
          >
            <Typography variant='lead'>
              <IntlText path='workflow.stages.lead' />
            </Typography>

            <StageTable stages={stats.stages} />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.workflowTools}>
          <Section
            id='workflow-tools'
            mark={5}
            title='workflow.tools.title'
            isActive={activeId === 'workflow-tools'}
          >
            <Typography variant='lead'>
              <IntlText path='workflow.tools.lead' />
            </Typography>

            <ToolsList stats={stats} />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
