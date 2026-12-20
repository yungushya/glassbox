import { useEffect, useRef, useState } from 'react';

import type { RefObject } from 'react';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

import { syncScanLabel } from '@/modules/glass/lib/scanLabel';
import {
  getPassedIds,
  getReachedIds,
  getScanStep
} from '@/modules/glass/lib/scanTiming';
import { useGlassStore } from '@/modules/glass/store/glassStore';
import type { IBlockRect } from '@/modules/glass/types/glass.types';

interface IScanProgress {
  reachedIds: string[];
  passedIds: string[];
}

const EMPTY_PROGRESS: IScanProgress = { reachedIds: [], passedIds: [] };

const isSameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

export const useGlassScan = (
  items: IBlockRect[] | null,
  lineRef: RefObject<HTMLElement | null>,
  isLeaving: boolean,
  bandRef?: RefObject<HTMLElement | null>
): IScanProgress => {
  const phase = useGlassStore((state) => state.phase);
  const finishScan = useGlassStore((state) => state.finishScan);
  const [progress, setProgress] = useState<IScanProgress>(EMPTY_PROGRESS);
  const itemsRef = useRef(items);
  const isMeasured = items !== null;
  const runKey = `${phase}:${isLeaving}`;
  const [prevRunKey, setPrevRunKey] = useState(runKey);

  if (prevRunKey !== runKey) {
    setPrevRunKey(runKey);
    setProgress(EMPTY_PROGRESS);
  }

  useEffect(() => {
    itemsRef.current = items;
  });

  useEffect(() => {
    if (phase !== 'scanning' || !isMeasured || isLeaving) return;

    const initial = itemsRef.current ?? [];

    if (
      initial.length === 0 ||
      window.matchMedia(REDUCED_MOTION_QUERY).matches
    ) {
      finishScan();

      return;
    }

    let isDisposed = false;
    let stop: VoidFunction | null = null;

    const run = async () => {
      const { gsap } = await import('gsap');

      if (isDisposed) return;

      let y = Math.min(...initial.map((block) => block.top));

      const place = () => {
        const line = lineRef.current;
        const band = bandRef?.current;

        if (band) band.style.setProperty('--scan-y', `${y}px`);

        if (!line) return;

        line.style.transform = `translateY(${y}px)`;
        syncScanLabel(line);
      };

      let lastAt = performance.now();

      const tick = () => {
        const now = performance.now();
        const deltaMs = now - lastAt;

        lastAt = now;

        const blocks = itemsRef.current ?? [];
        const end = Math.max(
          ...blocks.map((block) => block.top + block.height)
        );

        y += getScanStep(deltaMs);

        if (blocks.length === 0 || y >= end) {
          y = Math.max(y, end);
          place();
          setProgress({
            reachedIds: getReachedIds(blocks, y),
            passedIds: getPassedIds(blocks, y)
          });
          finishScan();

          return;
        }

        place();

        const reachedIds = getReachedIds(blocks, y);
        const passedIds = getPassedIds(blocks, y);

        setProgress((prev) =>
          isSameIds(prev.reachedIds, reachedIds) &&
          isSameIds(prev.passedIds, passedIds)
            ? prev
            : { reachedIds, passedIds }
        );
      };

      place();
      setProgress(EMPTY_PROGRESS);
      gsap.ticker.add(tick);

      stop = () => {
        gsap.ticker.remove(tick);
      };
    };

    void run();

    return () => {
      isDisposed = true;
      stop?.();
    };
  }, [phase, isMeasured, isLeaving, finishScan, lineRef, bandRef]);

  if (phase === 'ready') {
    const ids = (items ?? []).map((item) => item.id);

    return { reachedIds: ids, passedIds: ids };
  }

  if (phase !== 'scanning') return EMPTY_PROGRESS;

  return progress;
};
