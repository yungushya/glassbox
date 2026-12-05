import { IntlText } from '@/contexts/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import type { IStageNotes } from '@/modules/workflow/types/workflow.types';

import {
  Accordion,
  AccordionItem,
  JournalNote,
  Typography
} from '@/components/ui';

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
    <div className='grid gap-4'>
      <Accordion data-notes>
        {notes.map((stage) => (
          <AccordionItem
            key={stage.stage}
            data-notes-stage={stage.stage}
            summary={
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
            }
          >
            <div className='grid gap-6 border-t border-border p-4'>
              {stage.entries.map((entry) => (
                <div
                  key={entry.id}
                  className='grid gap-3'
                >
                  <Typography
                    as='p'
                    variant='label'
                    {...JOURNAL_ORIGINAL}
                  >
                    {entry.title}
                  </Typography>

                  {entry.aiMistakes.length > 0 ? (
                    <div className='grid gap-2'>
                      <Typography variant='eyebrow'>
                        <IntlText path='workflow.mistakes.mistakesTitle' />
                      </Typography>

                      <ul
                        className={LIST_CLASS}
                        {...JOURNAL_ORIGINAL}
                      >
                        {entry.aiMistakes.map((text, index) => (
                          <li key={`${index}-${text}`}>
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

                      <ul
                        className={LIST_CLASS}
                        {...JOURNAL_ORIGINAL}
                      >
                        {entry.ownerFixes.map((text, index) => (
                          <li key={`${index}-${text}`}>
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
          </AccordionItem>
        ))}
      </Accordion>

      <JournalNote />
    </div>
  );
};
