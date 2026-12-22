import { useIntl } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { GlassCard } from '@/modules/glass/components/GlassCard';
import { GlassDim } from '@/modules/glass/components/GlassDim';
import { GlassDock } from '@/modules/glass/components/GlassDock';
import { GlassDot } from '@/modules/glass/components/GlassDot';
import { GlassFrame } from '@/modules/glass/components/GlassFrame';
import { GlassLeaders } from '@/modules/glass/components/GlassLeaders';
import { GlassScanBand } from '@/modules/glass/components/GlassScanBand';
import { GlassScanLine } from '@/modules/glass/components/GlassScanLine';
import { GlassSheet } from '@/modules/glass/components/GlassSheet';
import { useGlassOverlay } from '@/modules/glass/hooks/useGlassOverlay';
import { useNotesPresence } from '@/modules/glass/hooks/useNotesPresence';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

interface IGlassOverlayProps {
  annotations: Record<string, IAnnotation>;
  isLeaving: boolean;
}

export const GlassOverlay = ({
  annotations,
  isLeaving
}: IGlassOverlayProps) => {
  const {
    measure,
    frameInset,
    frameRadius,
    cardLeft,
    lineRef,
    bandRef,
    blocks,
    groups,
    placements,
    shifts,
    reachedIds,
    passedIds,
    isDesktop,
    isScanning,
    areNotesVisible,
    cardMaxHeight,
    onCardHeight
  } = useGlassOverlay(annotations, isLeaving);
  const { t } = useIntl();
  const { isMounted: areNotesMounted, isHiding: areNotesHiding } =
    useNotesPresence(areNotesVisible);
  const reachedBlocks = blocks.filter((block) => reachedIds.includes(block.id));
  const passedBlocks = blocks.filter((block) => passedIds.includes(block.id));

  return (
    <>
      <aside
        aria-label={t('glass.layer.label')}
        data-glass-layer=''
        data-leaving={isLeaving ? '' : undefined}
        inert={isLeaving}
        className={cn(
          'pointer-events-none absolute inset-0 z-(--z-glass)',
          isLeaving && 'motion-safe:animate-glass-out'
        )}
      >
        {measure && (
          <GlassDim
            rects={reachedBlocks.map((block) => block.rect)}
            inset={frameInset}
            radius={frameRadius}
            width={measure.width}
            height={measure.height}
          />
        )}

        {isScanning && <GlassScanLine lineRef={lineRef} />}

        {areNotesMounted && (
          <div
            data-glass-notes=''
            data-hiding={areNotesHiding ? '' : undefined}
            inert={areNotesHiding}
            className={cn(
              'pointer-events-none absolute inset-0',
              areNotesHiding && 'motion-safe:animate-glass-out'
            )}
          >
            {reachedBlocks.map((block) => (
              <GlassFrame
                key={block.id}
                block={block}
              />
            ))}

            {isDesktop && measure && (
              <GlassLeaders
                groups={groups}
                passedIds={passedIds}
                placements={placements}
                cardLeft={cardLeft}
                height={measure.height}
              />
            )}

            {isDesktop &&
              groups.map((group) => (
                <GlassCard
                  key={group.id}
                  group={group}
                  top={
                    (placements[group.id]?.top ?? group.topBlock.rect.top) -
                    (shifts[group.id] ?? 0)
                  }
                  shift={shifts[group.id] ?? 0}
                  maxHeight={cardMaxHeight}
                  isVisible={passedIds.includes(group.topBlock.id)}
                  onHeight={onCardHeight}
                />
              ))}

            {!isDesktop &&
              passedBlocks.map((block) => (
                <GlassDot
                  key={block.id}
                  block={block}
                  total={groups.length}
                  pageWidth={measure?.width ?? 0}
                />
              ))}
          </div>
        )}

        <GlassDock
          groupIds={groups.map((group) => group.id)}
          blocksCount={blocks.length}
          isDesktop={isDesktop}
        />

        <GlassSheet
          groups={groups}
          isDesktop={isDesktop}
        />
      </aside>

      {isScanning && <GlassScanBand bandRef={bandRef} />}
    </>
  );
};
