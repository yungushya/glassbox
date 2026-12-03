import { IntlText } from '@/contexts/intl';

import type { IUsageStats } from '@/types/usage.types';

import { AI_MODELS, DEV_ENVIRONMENTS } from '@/data/tooling';

import { Typography } from '@/components/ui';

import type { IWorkflowStats } from '../types/workflow.types';

interface IToolsListProps {
  stats: IWorkflowStats;
  usage: IUsageStats | null;
}

const LIST_CLASS =
  'm-0 grid max-w-(--measure) list-none gap-4 p-0 marker:text-accent-text';

export const ToolsList = ({ stats, usage }: IToolsListProps) => (
  <div className='grid gap-8'>
    <div className='grid gap-8 md:grid-cols-3'>
      <div
        data-reveal-target
        className='grid content-start gap-3'
      >
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.tools.environmentsTitle' />
        </Typography>

        <ul className={LIST_CLASS}>
          {DEV_ENVIRONMENTS.map((item) => (
            <li
              key={item.id}
              className='grid gap-1'
            >
              <Typography
                as='span'
                variant='label'
              >
                {item.name}
              </Typography>

              <Typography variant='body'>
                <IntlText path={item.role} />
              </Typography>
            </li>
          ))}
        </ul>
      </div>

      <div
        data-reveal-target
        data-models
        className='grid content-start gap-3'
      >
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.tools.modelsTitle' />
        </Typography>

        <ul className={LIST_CLASS}>
          {AI_MODELS.map((item) => {
            const row = usage?.models.find((model) => model.model === item.id);

            return (
              <li
                key={item.id}
                className='grid gap-1'
              >
                <Typography
                  as='span'
                  variant='label'
                >
                  {item.name}
                </Typography>

                <Typography variant='body'>
                  <IntlText path={item.role} />
                </Typography>

                {row ? (
                  <Typography variant='caption'>
                    <IntlText
                      path='workflow.tools.modelLine'
                      values={{ messages: row.messages }}
                    />
                  </Typography>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      <div
        data-reveal-target
        className='grid content-start gap-3'
      >
        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path='workflow.tools.agentsTitle' />
        </Typography>

        {stats.agents.length === 0 ? (
          <Typography
            variant='body'
            tone='muted'
          >
            <IntlText path='workflow.empty' />
          </Typography>
        ) : (
          <ul className={LIST_CLASS}>
            {stats.agents.map((agent) => (
              <li key={`${agent.name}|${agent.model}`}>
                <Typography variant='body'>
                  <IntlText
                    path='workflow.tools.agentLine'
                    values={{
                      name: agent.name,
                      model: agent.model,
                      entries: agent.entries
                    }}
                  />
                </Typography>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>

    <Typography variant='caption'>
      <IntlText path='workflow.tools.browserNote' />
    </Typography>
  </div>
);
