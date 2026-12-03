import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import type { IStageNotes } from '../types/workflow.types';

interface IMistakesListProps {
  notes: readonly IStageNotes[];
}

const LIST_CLASS =
  'm-0 grid list-disc gap-2 pl-6 marker:text-accent-text max-w-(--measure)';

export const MistakesList = ({ notes }: IMistakesListProps) => {
  if (notes.length === 0) {
    return (
      <Typography
        variant='body'
        tone='muted'
      >
        <IntlText path='workflow.mistakes.noNotes' />
      </Typography>
    );
  }

  return (
    <div
      data-notes
      className='grid gap-3'
    >
      {notes.map((stage) => (
        <details
          key={stage.stage}
          data-notes-stage={stage.stage}
          className='group rounded-sm border border-border bg-surface'
        >
          <summary className='flex min-h-11 cursor-pointer items-center px-4 py-2'>
            <Typography
              as='span'
              variant='label'
            >
              <IntlText
                path='workflow.mistakes.stageSummary'
                values={{
                  stage: stage.stage,
                  mistakes: stage.aiMistakes,
                  fixes: stage.ownerFixes
                }}
              />
            </Typography>
          </summary>

          <div className='grid gap-6 border-t border-border p-4'>
            {stage.entries.map((entry) => (
              <div
                key={entry.id}
                className='grid gap-3'
              >
                <Typography
                  as='p'
                  variant='label'
                >
                  {entry.title}
                </Typography>

                {entry.aiMistakes.length > 0 ? (
                  <div className='grid gap-2'>
                    <Typography variant='eyebrow'>
                      <IntlText path='workflow.mistakes.mistakesTitle' />
                    </Typography>

                    <ul className={LIST_CLASS}>
                      {entry.aiMistakes.map((text) => (
                        <li key={text}>
                          <Typography
                            as='span'
                            variant='body'
                          >
                            {text}
                          </Typography>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {entry.ownerFixes.length > 0 ? (
                  <div className='grid gap-2'>
                    <Typography variant='eyebrow'>
                      <IntlText path='workflow.mistakes.fixesTitle' />
                    </Typography>

                    <ul className={LIST_CLASS}>
                      {entry.ownerFixes.map((text) => (
                        <li key={text}>
                          <Typography
                            as='span'
                            variant='body'
                          >
                            {text}
                          </Typography>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
};
