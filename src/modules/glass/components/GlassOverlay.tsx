import { useIntl } from '@/contexts/intl';

import { useGlassOverlay } from '../hooks/useGlassOverlay';
import type { IAnnotation } from '../types/glass.types';
import { GlassCard } from './GlassCard';
import { GlassDim } from './GlassDim';
import { GlassDock } from './GlassDock';
import { GlassDot } from './GlassDot';
import { GlassFrame } from './GlassFrame';
import { GlassLeaders } from './GlassLeaders';
import { GlassScanLine } from './GlassScanLine';
import { GlassSheet } from './GlassSheet';

interface IGlassOverlayProps {
  annotations: Record<string, IAnnotation>;
}

export const GlassOverlay = ({ annotations }: IGlassOverlayProps) => {
  const {
    measure,
    frameInset,
    cardLeft,
    lineRef,
    blocks,
    groups,
    placements,
    scannedIds,
    isDesktop,
    isReady,
    isScanning,
    areNotesVisible,
    cardMaxHeight,
    onCardHeight
  } = useGlassOverlay(annotations);
  const { t } = useIntl();
  const showNotes = isReady && areNotesVisible;

  return (
    <aside
      aria-label={t('glass.layer.label')}
      className='pointer-events-none absolute inset-0 z-(--z-glass)'
    >
      {measure && (
        <GlassDim
          rects={blocks.map((block) => block.rect)}
          inset={frameInset}
          width={measure.width}
          height={measure.height}
        />
      )}

      {isScanning && <GlassScanLine lineRef={lineRef} />}

      {areNotesVisible &&
        blocks
          .filter((block) => scannedIds.includes(block.id))
          .map((block) => (
            <GlassFrame
              key={block.id}
              block={block}
            />
          ))}

      {showNotes && isDesktop && measure && (
        <GlassLeaders
          groups={groups}
          placements={placements}
          cardLeft={cardLeft}
          height={measure.height}
        />
      )}

      {showNotes &&
        isDesktop &&
        groups.map((group, index) => (
          <GlassCard
            key={group.id}
            group={group}
            top={placements[group.id]?.top ?? group.topBlock.rect.top}
            maxHeight={cardMaxHeight}
            index={index}
            onHeight={onCardHeight}
          />
        ))}

      {showNotes &&
        !isDesktop &&
        blocks.map((block) => (
          <GlassDot
            key={block.id}
            block={block}
            total={groups.length}
            pageWidth={measure?.width ?? 0}
          />
        ))}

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
  );
};
