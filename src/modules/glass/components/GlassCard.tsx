import { Crosshair, Minus, Plus } from 'lucide-react';

import { IntlText, useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { AnnotationBody } from '@/modules/glass/components/AnnotationBody';
import { AnnotationTitleContext } from '@/modules/glass/components/AnnotationSection';
import { useBlockTitle } from '@/modules/glass/hooks/useBlockTitle';
import { useGlassCard } from '@/modules/glass/hooks/useGlassCard';
import { useGroupTitle } from '@/modules/glass/hooks/useGroupTitle';
import type { IOverlayGroup } from '@/modules/glass/types/group.types';

import {
  AnnotationCard,
  Button,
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
    toggleRef,
    titleId,
    bodyId,
    isCollapsed,
    onToggle,
    onCollapse,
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
      <header className='flex shrink-0 items-start justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-3'>
          <Typography
            variant='caption'
            tone='text'
            className='grid size-8 shrink-0 place-items-center rounded-pill border-(length:--border-width-segment) border-border-strong font-heading font-semibold tabular-nums'
          >
            {group.number}
          </Typography>

          <Typography
            as='h2'
            variant='caption'
            tone='text'
            id={titleId}
            className='font-heading text-item leading-snug font-bold'
            {...(group.annotation ? JOURNAL_ORIGINAL : {})}
          >
            {title}
          </Typography>
        </div>

        <div className='flex shrink-0 gap-2'>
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
            ref={toggleRef}
            aria-expanded={!isCollapsed}
            aria-controls={bodyId}
            tone='accent'
            className='group/toggle'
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
          <AnnotationTitleContext value={titleId}>
            <AnnotationBody
              annotation={group.annotation}
              blockIds={group.blockIds}
            />
          </AnnotationTitleContext>

          <Button
            variant='secondary'
            className='mt-4'
            onClick={onCollapse}
          >
            <IntlText path='glass.note.showLess' />
          </Button>
        </div>
      </Collapse>
    </AnnotationCard>
  );
};
