import { useEffect, useRef } from 'react';

import { useMagnet } from '@/hooks/useMagnet';
import { useMediaQuery } from '@/hooks/useMediaQuery';

import {
  CURSOR_EASE,
  CURSOR_HOT_SELECTOR,
  CURSOR_SETTLE_PX,
  FINE_POINTER_QUERY
} from '@/constants/cursor';
import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

export const usePosterCursor = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isFine = useMediaQuery(FINE_POINTER_QUERY);
  const isReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const isEnabled = isFine && !isReduced;

  useMagnet(isEnabled);

  useEffect(() => {
    const node = ref.current;

    if (!isEnabled || !node) return;

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let frame = 0;
    let isPlaced = false;

    const tick = () => {
      pos.x += (target.x - pos.x) * CURSOR_EASE;
      pos.y += (target.y - pos.y) * CURSOR_EASE;
      node.style.translate = `${pos.x}px ${pos.y}px`;

      const isSettled =
        Math.abs(target.x - pos.x) < CURSOR_SETTLE_PX &&
        Math.abs(target.y - pos.y) < CURSOR_SETTLE_PX;

      frame = isSettled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      target.x = event.clientX;
      target.y = event.clientY;

      if (!isPlaced) {
        pos.x = target.x;
        pos.y = target.y;
        isPlaced = true;
      }

      node.dataset.on = 'true';

      const source = event.target;
      const isHot =
        source instanceof Element && source.closest(CURSOR_HOT_SELECTOR);

      node.dataset.hot = isHot ? 'true' : 'false';

      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      node.dataset.on = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      node.dataset.on = 'false';
    };
  }, [isEnabled]);

  return { ref, isEnabled };
};
