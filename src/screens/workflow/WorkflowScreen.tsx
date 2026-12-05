'use client';

import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';
import type { IMeasurements } from '@/types/measurements.types';
import type { IUsageStats } from '@/types/usage.types';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import {
  ContextBlock,
  type ICommitSummary,
  IntegrationsList,
  type IWorkflowData,
  KeyPromptList,
  MeasurementsTable,
  MistakesList,
  ProcessList,
  RolesBlock,
  RuleList,
  StageTable,
  STAT_KEYS,
  StatList,
  ToolsList,
  UsageTables,
  VerificationBlock
} from '@/modules/workflow';

import { RouteMain, Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

const SECTION_IDS = [
  'workflow-stats',
  'workflow-tools',
  'workflow-integrations',
  'workflow-roles',
  'workflow-process',
  'workflow-rules',
  'workflow-prompts',
  'workflow-verification',
  'workflow-mistakes',
  'workflow-stages',
  'workflow-tokens'
] as const;

interface IWorkflowScreenProps {
  data: IWorkflowData;
  usage: IUsageStats | null;
  measurements: IMeasurements;
  period: ICommitSummary;
}

interface ISectionSpec {
  id: Exclude<(typeof SECTION_IDS)[number], 'workflow-stats'>;
  xray: string;
  title: TMessagePath;
  lead: TMessagePath;
}

const SECTIONS: readonly ISectionSpec[] = [
  {
    id: 'workflow-tools',
    xray: XRAY_IDS.workflowTools,
    title: 'workflow.tools.title',
    lead: 'workflow.tools.lead'
  },
  {
    id: 'workflow-integrations',
    xray: XRAY_IDS.workflowIntegrations,
    title: 'workflow.integrations.title',
    lead: 'workflow.integrations.lead'
  },
  {
    id: 'workflow-roles',
    xray: XRAY_IDS.workflowRoles,
    title: 'workflow.roles.title',
    lead: 'workflow.roles.lead'
  },
  {
    id: 'workflow-process',
    xray: XRAY_IDS.workflowProcess,
    title: 'workflow.process.title',
    lead: 'workflow.process.lead'
  },
  {
    id: 'workflow-rules',
    xray: XRAY_IDS.workflowRules,
    title: 'workflow.rules.title',
    lead: 'workflow.rules.lead'
  },
  {
    id: 'workflow-prompts',
    xray: XRAY_IDS.workflowPrompts,
    title: 'workflow.prompts.title',
    lead: 'workflow.prompts.lead'
  },
  {
    id: 'workflow-verification',
    xray: XRAY_IDS.workflowVerification,
    title: 'workflow.verification.title',
    lead: 'workflow.verification.lead'
  },
  {
    id: 'workflow-mistakes',
    xray: XRAY_IDS.workflowMistakes,
    title: 'workflow.mistakes.title',
    lead: 'workflow.mistakes.lead'
  },
  {
    id: 'workflow-stages',
    xray: XRAY_IDS.workflowStages,
    title: 'workflow.stages.title',
    lead: 'workflow.stages.lead'
  },
  {
    id: 'workflow-tokens',
    xray: XRAY_IDS.workflowTokens,
    title: 'workflow.tokens.title',
    lead: 'workflow.tokens.lead'
  }
];

export const WorkflowScreen = ({
  data,
  usage,
  measurements,
  period
}: IWorkflowScreenProps) => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);
  const { stats, keyPrompts, notes } = data;

  const bodies = {
    'workflow-tools': (
      <ToolsList
        stats={stats}
        usage={usage}
      />
    ),
    'workflow-integrations': <IntegrationsList usage={usage} />,
    'workflow-roles': <RolesBlock stats={stats} />,
    'workflow-process': (
      <>
        <ProcessList />

        <ContextBlock clearCommands={usage?.clearCommands ?? null} />
      </>
    ),
    'workflow-rules': <RuleList />,
    'workflow-prompts': <KeyPromptList items={keyPrompts} />,
    'workflow-verification': (
      <>
        <VerificationBlock stats={stats} />

        <MeasurementsTable measurements={measurements} />
      </>
    ),
    'workflow-mistakes': <MistakesList notes={notes} />,
    'workflow-stages': <StageTable stages={stats.stages} />,
    'workflow-tokens': <UsageTables usage={usage} />
  } as const;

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
              period={period}
            />

            <Typography
              variant='caption'
              className='max-w-(--measure)'
            >
              <IntlText path='workflow.stats.note' />
            </Typography>
          </Section>
        </XRayBlock>

        {SECTIONS.map((section, index) => (
          <XRayBlock
            key={section.id}
            id={section.xray}
          >
            <Section
              id={section.id}
              mark={index + 2}
              title={section.title}
              isActive={activeId === section.id}
            >
              <Typography variant='lead'>
                <IntlText path={section.lead} />
              </Typography>

              {bodies[section.id]}
            </Section>
          </XRayBlock>
        ))}
      </RouteMain>
    </div>
  );
};
