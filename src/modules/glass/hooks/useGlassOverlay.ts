import { useEffect, useRef, useState } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { DESKTOP_QUERY } from '@/constants/glass';

import {
  ATTACH_OFFSET_PX,
  CARD_ESTIMATE_HEIGHT_PX,
  CARD_GAP_PX
} from '@/modules/glass/constants/layout';
import { useBlockRects } from '@/modules/glass/hooks/useBlockRects';
import { useGlassScan } from '@/modules/glass/hooks/useGlassScan';
import { useScrollY } from '@/modules/glass/hooks/useScrollY';
import { fitCardsToViewport } from '@/modules/glass/lib/fitCardsToViewport';
import { getCardMaxHeight } from '@/modules/glass/lib/getCardMaxHeight';
import { getObstacleSpans } from '@/modules/glass/lib/getObstacleSpans';
import { groupAnnotations } from '@/modules/glass/lib/groupAnnotations';
import { layoutAnnotations } from '@/modules/glass/lib/layoutAnnotations';
import { getNoteId } from '@/modules/glass/lib/noteId';
import { useGlassStore } from '@/modules/glass/store/glassStore';
import type {
  IAnnotation,
  IGlassTokens,
  ILayoutResult,
  IOverlayBlock
} from '@/modules/glass/types/glass.types';
import type { IOverlayGroup } from '@/modules/glass/types/group.types';

const EMPTY_TOKENS: IGlassTokens = {
  frameInset: 0,
  frameRadius: 0,
  gutter: 0,
  cardWidth: 0,
  headerHeight: 0
};

export const useGlassOverlay = (
  annotations: Record<string, IAnnotation>,
  isLeaving: boolean
) => {
  const measure = useBlockRects();
  const lineRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const { reachedIds, passedIds } = useGlassScan(
    measure?.items ?? null,
    lineRef,
    isLeaving,
    bandRef
  );
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const phase = useGlassStore((state) => state.phase);
  const areNotesVisible = useGlassStore((state) => state.areNotesVisible);
  const setNoteIds = useGlassStore((state) => state.setNoteIds);
  const scrollY = useScrollY(isDesktop);
  const [heights, setHeights] = useState<Record<string, number>>({});

  const onCardHeight = (id: string, height: number) =>
    setHeights((prev) =>
      prev[id] === height ? prev : { ...prev, [id]: height }
    );

  const tokens = measure?.tokens ?? EMPTY_TOKENS;
  const rects = measure?.items ?? [];
  const baseGroups = groupAnnotations(
    rects.map((rect) => ({ id: rect.id, top: rect.top })),
    annotations
  );
  const numberByBlock = new Map<string, number>();

  for (const group of baseGroups) {
    for (const blockId of group.blockIds)
      numberByBlock.set(blockId, group.number);
  }

  const blocks: IOverlayBlock[] = rects.map((rect) => ({
    id: rect.id,
    number: numberByBlock.get(rect.id) ?? 0,
    rect,
    status: annotations[rect.id]?.status ?? 'none'
  }));

  const groups: IOverlayGroup[] = baseGroups.flatMap((group) => {
    const groupBlocks = group.blockIds.flatMap((blockId) =>
      blocks.filter((block) => block.id === blockId)
    );
    const [topBlock] = groupBlocks;

    if (!topBlock) return [];

    return [
      {
        ...group,
        blocks: groupBlocks,
        topBlock,
        status: group.annotation?.status ?? 'none',
        noteId: getNoteId(group.blockIds[0] ?? group.id)
      }
    ];
  });

  const noteIds: Record<string, string> = {};

  for (const group of groups) {
    for (const blockId of group.blockIds) noteIds[blockId] = group.noteId;
  }

  const noteIdsKey = JSON.stringify(noteIds);

  useEffect(() => {
    const ids: Record<string, string> = JSON.parse(noteIdsKey);

    setNoteIds(ids);
  }, [noteIdsKey, setNoteIds]);

  useEffect(() => () => setNoteIds({}), [setNoteIds]);

  const frameInset = tokens.frameInset;
  const frameRadius = tokens.frameRadius;
  const cardLeft = measure
    ? Math.max(0, measure.width - tokens.gutter - tokens.cardWidth)
    : 0;
  const cardMaxHeight = measure
    ? getCardMaxHeight({
        count: groups.length,
        top: tokens.headerHeight + CARD_GAP_PX,
        bottom: measure.contentBottom,
        gap: CARD_GAP_PX,
        viewport: measure.viewportHeight - 2 * CARD_GAP_PX
      })
    : undefined;
  const placements: Record<string, ILayoutResult> = {};

  if (measure) {
    const results = layoutAnnotations(
      groups.map((group) => ({
        id: group.id,
        blockTop: group.topBlock.rect.top,
        blockHeight: group.topBlock.rect.height,
        height: Math.min(
          heights[group.id] ?? CARD_ESTIMATE_HEIGHT_PX,
          cardMaxHeight ?? Infinity
        )
      })),
      {
        gap: CARD_GAP_PX,
        minTop: tokens.headerHeight + CARD_GAP_PX,
        maxBottom: measure.contentBottom,
        attachOffset: ATTACH_OFFSET_PX,
        obstacles: getObstacleSpans(measure.obstacles, cardLeft, CARD_GAP_PX)
      }
    );

    for (const result of results) placements[result.id] = result;
  }

  const shifts: Record<string, number> = measure
    ? fitCardsToViewport(
        groups.flatMap((group) => {
          const placement = placements[group.id];

          if (!placement) return [];

          const blockBottom = Math.max(
            ...group.blocks.map((block) => block.rect.top + block.rect.height)
          );

          return [
            {
              id: group.id,
              top: placement.top,
              height: Math.min(
                heights[group.id] ?? CARD_ESTIMATE_HEIGHT_PX,
                cardMaxHeight ?? Infinity
              ),
              blockTop: group.topBlock.rect.top,
              blockBottom
            }
          ];
        }),
        {
          scrollY,
          viewport: measure.viewportHeight,
          margin: CARD_GAP_PX,
          minTop: tokens.headerHeight,
          attach: ATTACH_OFFSET_PX,
          maxBottom: measure.contentBottom
        }
      )
    : {};
  const fittedPlacements: Record<string, ILayoutResult> = {};

  for (const [id, placement] of Object.entries(placements)) {
    const shift = shifts[id] ?? 0;

    fittedPlacements[id] = {
      ...placement,
      top: placement.top + shift,
      cardAnchorY: placement.cardAnchorY + shift
    };
  }

  return {
    measure,
    frameInset,
    frameRadius,
    cardLeft,
    lineRef,
    bandRef,
    blocks,
    groups,
    placements: fittedPlacements,
    shifts,
    reachedIds,
    passedIds,
    isDesktop,
    isReady: phase === 'ready',
    isScanning: phase === 'scanning',
    areNotesVisible,
    cardMaxHeight,
    onCardHeight
  };
};
