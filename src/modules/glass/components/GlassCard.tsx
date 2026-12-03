import { ChevronDown, ChevronUp, Crosshair } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { DURATION_MS } from '@/constants/motion';

import { Button, Typography } from '@/components/ui';

import { useBlockTitle } from '../hooks/useBlockTitle';
import { useGlassCard } from '../hooks/useGlassCard';
import { useGroupTitle } from '../hooks/useGroupTitle';
import type { IOverlayGroup } from '../types/group.types';
import { AnnotationBody } from './AnnotationBody';

interface IGlassCardProps {
  group: IOverlayGroup;
  top: number;
  index: number;
  onHeight: (id: string, height: number) => void;
}

export const GlassCard = ({ group, top, index, onHeight }: IGlassCardProps) => {
  const { t } = useIntl();
  const title = useGroupTitle(group.annotation);
  const firstBlockTitle = useBlockTitle(group.topBlock.id, undefined);
  const { ref, titleId, bodyId, isCollapsed, onToggle, onToBlock } =
    useGlassCard(group.id, group.topBlock.id, onHeight);
  const Chevron = isCollapsed ? ChevronDown : ChevronUp;

  return (
    <article
      ref={ref}
      id={group.noteId}
      aria-labelledby={titleId}
      style={{ top, animationDelay: `${index * DURATION_MS.step}ms` }}
      className='pointer-events-auto absolute right-(--gutter) grid w-(--glass-card-width) gap-3 border-2 border-accent bg-raised p-4 shadow-annotation motion-safe:animate-enter-x'
    >
      <header className='grid gap-2'>
        <div className='flex items-center justify-between gap-2'>
          <Typography variant='eyebrow'>{group.number}</Typography>

          <div className='flex gap-2'>
            <Button
              variant='secondary'
              className='size-11 shrink-0 px-0'
              aria-label={t('glass.note.toBlockLabel', {
                title: firstBlockTitle
              })}
              onClick={onToBlock}
            >
              <Crosshair
                aria-hidden='true'
                className='size-5'
              />
            </Button>

            <Button
              variant='secondary'
              className='size-11 shrink-0 px-0'
              aria-expanded={!isCollapsed}
              aria-controls={bodyId}
              aria-label={t(
                isCollapsed ? 'glass.note.expand' : 'glass.note.collapse',
                { title }
              )}
              onClick={onToggle}
            >
              <Chevron
                aria-hidden='true'
                className='size-5'
              />
            </Button>
          </div>
        </div>

        <Typography
          as='h2'
          variant='label'
          tone='text'
          id={titleId}
        >
          {title}
        </Typography>
      </header>

      <div
        id={bodyId}
        hidden={isCollapsed}
      >
        <AnnotationBody
          annotation={group.annotation}
          blockIds={group.blockIds}
        />
      </div>
    </article>
  );
};
