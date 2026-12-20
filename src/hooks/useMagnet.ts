import { useEffect } from 'react';

import {
  MAGNET_EASE,
  MAGNET_EXIT_REACH,
  MAGNET_LAYER_SELECTOR,
  MAGNET_MAX_PX,
  MAGNET_PULL,
  MAGNET_REACH,
  MAGNET_SELECTOR,
  MAGNET_SETTLE_PX
} from '@/constants/cursor';

interface IMagnetState {
  layer: HTMLElement;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isEngaged: boolean;
}

const clampPull = (value: number) =>
  Math.max(-MAGNET_MAX_PX, Math.min(MAGNET_MAX_PX, value));

export const useMagnet = (isEnabled: boolean) => {
  useEffect(() => {
    if (!isEnabled) return;

    const states = new Map<HTMLElement, IMagnetState>();
    let frame = 0;

    const tick = () => {
      let isMoving = false;

      states.forEach((state, item) => {
        state.x += (state.targetX - state.x) * MAGNET_EASE;
        state.y += (state.targetY - state.y) * MAGNET_EASE;

        const isSettled =
          Math.abs(state.targetX - state.x) < MAGNET_SETTLE_PX &&
          Math.abs(state.targetY - state.y) < MAGNET_SETTLE_PX;

        if (isSettled && !state.isEngaged) {
          state.layer.style.transform = '';
          states.delete(item);

          return;
        }

        state.layer.style.transform = `translate(${state.x}px, ${state.y}px)`;
        isMoving = isMoving || !isSettled;
      });

      frame = isMoving || states.size ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      document
        .querySelectorAll<HTMLElement>(MAGNET_SELECTOR)
        .forEach((item) => {
          const layer = item.querySelector<HTMLElement>(MAGNET_LAYER_SELECTOR);

          if (!layer) return;

          const box = item.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height / 2);
          const size = Math.max(box.width, box.height);
          const existing = states.get(item);
          const reach =
            size * (existing?.isEngaged ? MAGNET_EXIT_REACH : MAGNET_REACH);
          const isNear = Math.hypot(dx, dy) < reach;

          if (!isNear && !existing) return;

          const state = existing ?? {
            layer,
            x: 0,
            y: 0,
            targetX: 0,
            targetY: 0,
            isEngaged: false
          };

          state.isEngaged = isNear;
          state.targetX = isNear ? clampPull(dx * MAGNET_PULL) : 0;
          state.targetY = isNear ? clampPull(dy * MAGNET_PULL) : 0;
          states.set(item, state);
        });

      if (states.size) start();
    };

    const release = () => {
      states.forEach((state) => {
        state.isEngaged = false;
        state.targetX = 0;
        state.targetY = 0;
      });

      if (states.size) start();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', release);
      states.forEach((state) => {
        state.layer.style.transform = '';
      });
    };
  }, [isEnabled]);
};
