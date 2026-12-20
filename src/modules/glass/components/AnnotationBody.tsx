import { IntlText } from '@/contexts/intl';

import { AnnotationList } from '@/modules/glass/components/AnnotationList';
import { AnnotationSection } from '@/modules/glass/components/AnnotationSection';
import { ClampedCode } from '@/modules/glass/components/ClampedCode';
import { GroupBlocks } from '@/modules/glass/components/GroupBlocks';
import { NoDataBadge } from '@/modules/glass/components/NoDataBadge';
import { PromptField } from '@/modules/glass/components/PromptField';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

import { JournalNote, StatusBadge, Typography } from '@/components/ui';

interface IAnnotationBodyProps {
  annotation: IAnnotation | null;
  blockIds: string[];
}

export const AnnotationBody = ({
  annotation,
  blockIds
}: IAnnotationBodyProps) => {
  if (!annotation) {
    return (
      <div className='grid gap-3'>
        <NoDataBadge />

        <GroupBlocks blockIds={blockIds} />

        <Typography
          variant='caption'
          tone='text'
        >
          <IntlText path='glass.note.noEntry' />
        </Typography>
      </div>
    );
  }

  return (
    <div className='grid gap-3'>
      <StatusBadge status={annotation.status} />

      <GroupBlocks blockIds={blockIds} />

      <ol className='m-0 grid list-none border-b-(length:--border-width-card) border-border-strong p-0'>
        <AnnotationSection
          number={1}
          term={<IntlText path='glass.note.author' />}
        >
          <Typography
            as='span'
            variant='caption'
            tone='text'
          >
            <IntlText path={`glass.note.authors.${annotation.author}`} />
          </Typography>
        </AnnotationSection>

        {annotation.promptShort ? (
          <PromptField
            short={annotation.promptShort}
            full={annotation.prompt}
            number={2}
          />
        ) : (
          <AnnotationSection
            number={2}
            term={<IntlText path='glass.note.prompt' />}
            defaultOpen
          >
            {annotation.prompt ? (
              <ClampedCode term='glass.note.prompt'>
                {annotation.prompt}
              </ClampedCode>
            ) : (
              <Typography
                as='span'
                variant='caption'
                tone='text'
              >
                <IntlText path='glass.note.empty' />
              </Typography>
            )}
          </AnnotationSection>
        )}

        <AnnotationList
          term='glass.note.mistakes'
          number={3}
          items={annotation.aiMistakes}
        />

        <AnnotationList
          term='glass.note.fixes'
          number={4}
          items={annotation.ownerFixes}
        />

        <AnnotationList
          term='glass.note.checks'
          number={5}
          items={annotation.checks}
        />
      </ol>

      <JournalNote />
    </div>
  );
};
