import { useIntl } from '@/contexts/intl';

import { useGlassOverlay } from '../hooks/useGlassOverlay';
import type { IAnnotation } from '../types/glass.types';
import { GlassCard } from './GlassCard';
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
    lineRef,
    blocks,
    placements,
    scannedIds,
    isDesktop,
    isReady,
    isScanning,
    areNotesVisible,
    onCardHeight
  } = useGlassOverlay(annotations);
  const { t } = useIntl();
  const showNotes = isReady && areNotesVisible;
  const orderedBlocks = [...blocks].sort(
    (a, b) => (placements[a.id]?.top ?? 0) - (placements[b.id]?.top ?? 0)
  );

  return (
    <aside
      aria-label={t('glass.layer.label')}
      className='pointer-events-none absolute inset-0 z-(--z-glass)'
    >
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
          blocks={blocks}
          placements={placements}
          width={measure.width}
          height={measure.height}
        />
      )}

      {showNotes &&
        isDesktop &&
        orderedBlocks.map((block, index) => (
          <GlassCard
            key={block.id}
            block={block}
            top={placements[block.id]?.top ?? block.rect.top}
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
            total={blocks.length}
          />
        ))}

      <GlassDock
        blockIds={blocks.map((block) => block.id)}
        isDesktop={isDesktop}
      />

      <GlassSheet
        blocks={blocks}
        isDesktop={isDesktop}
      />
    </aside>
  );
};
