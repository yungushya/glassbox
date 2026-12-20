import { Crosshair, Minus, Plus } from 'lucide-react';

import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { AnnotationBody } from '@/modules/glass/components/AnnotationBody';
import { useBlockTitle } from '@/modules/glass/hooks/useBlockTitle';
import { useGlassCard } from '@/modules/glass/hooks/useGlassCard';
import { useGroupTitle } from '@/modules/glass/hooks/useGroupTitle';
import type { IOverlayGroup } from '@/modules/glass/types/group.types';

import {
  AnnotationCard,
  Collapse,
  IconButton,
  Typography
} from '@/components/ui';

interface IGlassCardProps {
  group: IOverlayGroup;
  top: number;
  maxHeight: number | undefined;
  isVisible: boolean;
  onHeight: (id: string, height: number) => void;
}

export const GlassCard = ({
  group,
  top,
  maxHeight,
  isVisible,
  onHeight
}: IGlassCardProps) => {
  const { t } = useIntl();
  const title = useGroupTitle(group.annotation);
  const firstBlockTitle = useBlockTitle(group.topBlock.id, undefined);
  const {
    ref,
    collapseRef,
    scrollRef,
    titleId,
    bodyId,
    isCollapsed,
    onToggle,
    onToBlock
  } = useGlassCard(group.id, group.topBlock.id, onHeight, isVisible);

  return (
    <AnnotationCard
      as='article'
      ref={ref}
      id={group.noteId}
      aria-labelledby={titleId}
      data-glass-note=''
      data-settle-scope=''
      isPending={!isVisible}
      data-visible={isVisible}
      inert={!isVisible}
      aria-hidden={isVisible ? undefined : true}
      style={{ top, maxHeight }}
      className={cn(
        'group/card absolute right-(--gutter) flex w-(--glass-card-width) flex-col gap-0 p-3 transition-[top] duration-(--duration-base) ease-base',
        isVisible ? 'pointer-events-auto' : 'glass-pending'
      )}
    >
      <header className='grid shrink-0 gap-2'>
        <div className='flex items-center justify-between gap-2'>
          <Typography
            variant='eyebrow'
            className='grid size-9 place-items-center rounded-full bg-inverse text-caption text-on-inverse'
          >
            {group.number}
          </Typography>

          <div className='flex gap-2'>
            <IconButton
              aria-label={t('glass.note.toBlockLabel', {
                title: firstBlockTitle
              })}
              onClick={onToBlock}
            >
              <Crosshair
                aria-hidden='true'
                className='size-5'
              />
            </IconButton>

            <IconButton
              aria-expanded={!isCollapsed}
              aria-controls={bodyId}
              className='group/toggle border-on-accent-fill bg-accent-fill text-on-accent-fill'
              aria-label={t(
                isCollapsed ? 'glass.note.expand' : 'glass.note.collapse',
                { title: firstBlockTitle }
              )}
              onClick={onToggle}
            >
              {isCollapsed ? (
                <Plus
                  aria-hidden='true'
                  className='size-5 transition-transform duration-(--duration-slow) ease-spring group-hover/toggle:rotate-90'
                />
              ) : (
                <Minus
                  aria-hidden='true'
                  className='size-5 transition-transform duration-(--duration-slow) ease-spring group-hover/toggle:rotate-180'
                />
              )}
            </IconButton>
          </div>
        </div>

        <Typography
          as='h2'
          variant='label'
          tone='text'
          id={titleId}
          {...(group.annotation ? JOURNAL_ORIGINAL : {})}
        >
          {title}
        </Typography>
      </header>

      <Collapse
        ref={collapseRef}
        id={bodyId}
        isOpen={!isCollapsed}
        className='min-h-0'
        innerClassName='flex flex-col'
      >
        <div
          ref={scrollRef}
          data-lenis-prevent
          className='min-h-0 overflow-y-auto overscroll-contain pt-3 data-settling:overflow-y-hidden'
        >
          <AnnotationBody
            annotation={group.annotation}
            blockIds={group.blockIds}
          />
        </div>
      </Collapse>
    </AnnotationCard>
  );
};
