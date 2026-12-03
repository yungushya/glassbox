import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import type { IWorkflowStats } from '../types/workflow.types';

interface IToolsListProps {
  stats: IWorkflowStats;
}

const LIST_CLASS =
  'm-0 grid max-w-(--measure) list-disc gap-2 pl-6 marker:text-accent-text';

export const ToolsList = ({ stats }: IToolsListProps) => (
  <div className='grid gap-8 md:grid-cols-3'>
    <div
      data-reveal-target
      className='grid content-start gap-3'
    >
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.tools.toolsTitle' />
      </Typography>

      {stats.tools.length === 0 ? (
        <Typography
          variant='body'
          tone='muted'
        >
          <IntlText path='workflow.empty' />
        </Typography>
      ) : (
        <ul className={LIST_CLASS}>
          {stats.tools.map((tool) => (
            <li key={tool}>
              <Typography
                as='span'
                variant='body'
              >
                {tool}
              </Typography>
            </li>
          ))}
        </ul>
      )}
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
              <Typography
                as='span'
                variant='body'
              >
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

    <div
      data-reveal-target
      className='grid content-start gap-3'
    >
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.tools.modelsTitle' />
      </Typography>

      {stats.models.length === 0 ? (
        <Typography
          variant='body'
          tone='muted'
        >
          <IntlText path='workflow.empty' />
        </Typography>
      ) : (
        <ul className={LIST_CLASS}>
          {stats.models.map((model) => (
            <li key={model}>
              <Typography
                as='span'
                variant='body'
              >
                {model}
              </Typography>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);
