import { useEffect, useRef, useState } from 'react';

import type { RefObject } from 'react';

import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

import { getScanDuration } from '../lib/scanTiming';
import { useGlassStore } from '../store/glassStore';
import type { IBlockRect } from '../types/glass.types';

export const useGlassScan = (
  items: IBlockRect[] | null,
  lineRef: RefObject<HTMLElement | null>
): string[] => {
  const phase = useGlassStore((state) => state.phase);
  const finishScan = useGlassStore((state) => state.finishScan);
  const [scannedIds, setScannedIds] = useState<string[]>([]);
  const itemsRef = useRef(items);
  const isMeasured = items !== null;

  useEffect(() => {
    itemsRef.current = items;
  });

  useEffect(() => {
    if (phase !== 'scanning' || !isMeasured) return;

    const blocks = itemsRef.current ?? [];

    if (
      blocks.length === 0 ||
      window.matchMedia(REDUCED_MOTION_QUERY).matches
    ) {
      finishScan();
      return;
    }

    let isDisposed = false;
    let stop: VoidFunction | null = null;

    const start = Math.min(...blocks.map((block) => block.top));
    const end = Math.max(...blocks.map((block) => block.top + block.height));

    const place = (y: number) => {
      const line = lineRef.current;

      if (line) line.style.transform = `translateY(${y}px)`;
    };

    const run = async () => {
      const { gsap } = await import('gsap');

      if (isDisposed) return;

      const proxy = { y: start };

      place(start);
      setScannedIds([]);

      const tween = gsap.to(proxy, {
        y: end,
        ease: 'none',
        duration: getScanDuration(end - start),
        onUpdate: () => {
          place(proxy.y);

          const next = blocks
            .filter((block) => block.top <= proxy.y)
            .map((block) => block.id);

          setScannedIds((prev) => (prev.length === next.length ? prev : next));
        },
        onComplete: () => {
          if (isDisposed) return;

          finishScan();
        }
      });

      stop = () => {
        tween.kill();
      };
    };

    void run();

    return () => {
      isDisposed = true;
      stop?.();
    };
  }, [phase, isMeasured, finishScan, lineRef]);

  if (phase === 'ready') return (items ?? []).map((item) => item.id);

  return scannedIds;
};
