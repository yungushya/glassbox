import { useRef, useState } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';

import { CARD_ESTIMATE_HEIGHT_PX, CARD_GAP_PX } from '../constants/layout';
import { layoutAnnotations } from '../lib/layoutAnnotations';
import { useGlassStore } from '../store/glassStore';
import type {
  IAnnotation,
  ILayoutResult,
  IOverlayBlock
} from '../types/glass.types';
import { useBlockRects } from './useBlockRects';
import { useGlassScan } from './useGlassScan';

export const useGlassOverlay = (annotations: Record<string, IAnnotation>) => {
  const measure = useBlockRects();
  const lineRef = useRef<HTMLDivElement>(null);
  const scannedIds = useGlassScan(measure?.items ?? null, lineRef);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const phase = useGlassStore((state) => state.phase);
  const areNotesVisible = useGlassStore((state) => state.areNotesVisible);
  const [heights, setHeights] = useState<Record<string, number>>({});

  const onCardHeight = (id: string, height: number) =>
    setHeights((prev) =>
      prev[id] === height ? prev : { ...prev, [id]: height }
    );

  const blocks: IOverlayBlock[] = (measure?.items ?? []).map((rect, index) => {
    const annotation = annotations[rect.id];

    return {
      id: rect.id,
      number: index + 1,
      rect,
      annotation,
      status: annotation?.status ?? 'none'
    };
  });

  const placements: Record<string, ILayoutResult> = {};

  if (measure) {
    const results = layoutAnnotations(
      measure.items.map((rect) => ({
        id: rect.id,
        blockTop: rect.top,
        blockHeight: rect.height,
        height: heights[rect.id] ?? CARD_ESTIMATE_HEIGHT_PX
      })),
      { gap: CARD_GAP_PX, minTop: 0, maxBottom: measure.height }
    );

    for (const result of results) placements[result.id] = result;
  }

  return {
    measure,
    lineRef,
    blocks,
    placements,
    scannedIds,
    isDesktop,
    isReady: phase === 'ready',
    isScanning: phase === 'scanning',
    areNotesVisible,
    onCardHeight
  };
};
