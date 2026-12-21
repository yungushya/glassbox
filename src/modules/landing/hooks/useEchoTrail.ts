import { useEffect, useRef } from 'react';

import {
  createEchoGhosts,
  decayPointer,
  echoOpacity,
  stepEcho
} from '@/lib/echoTrail';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { ECHO, FINE_HOVER_QUERY } from '@/constants/decor';
import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

const MILLIS = 1000;
const MAX_STEP = 0.04;

export const useEchoTrail = () => {
  const layerRef = useRef<HTMLSpanElement>(null);
  const fine = useMediaQuery(FINE_HOVER_QUERY);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const enabled = fine && !reduced;

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;

    if (!layer || !host || !enabled) return;

    const nodes = Array.from(
      layer.querySelectorAll<HTMLElement>('[data-echo]')
    );
    const ghosts = createEchoGhosts(nodes.length);
    const pointer = { vx: 0, vy: 0 };
    const last = { x: 0, y: 0, t: 0, on: false };
    let scrolledAt = 0;
    let frameAt = 0;
    let spread = 0;
    let id = 0;

    const measure = () => {
      spread = parseFloat(getComputedStyle(host).fontSize) * ECHO.spreadEm;
    };

    const paint = () => {
      nodes.forEach((node, index) => {
        const ghost = ghosts[index];

        if (!ghost) return;

        node.style.transform = `translate3d(${ghost.x.toFixed(1)}px, ${ghost.y.toFixed(1)}px, 0)`;
        node.style.opacity = echoOpacity(
          ghost,
          index,
          nodes.length,
          spread
        ).toFixed(2);
      });
    };

    const tick = (now: number) => {
      id = 0;

      const dt = Math.min((now - frameAt) / MILLIS, MAX_STEP);
      const blocked =
        document.documentElement.dataset.glass === 'on' ||
        now - scrolledAt < ECHO.scrollIdleMs ||
        now - last.t > ECHO.idleMs;

      frameAt = now;

      if (blocked) {
        pointer.vx = 0;
        pointer.vy = 0;
      } else {
        decayPointer(pointer, dt);
      }

      const moving = stepEcho(ghosts, pointer, spread, dt);

      paint();

      if (moving) id = requestAnimationFrame(tick);
    };

    const start = () => {
      if (id) return;

      frameAt = performance.now();
      id = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      const now = performance.now();
      const dt = Math.max(1, now - last.t) / MILLIS;

      if (last.on && dt < 0.2) {
        pointer.vx = pointer.vx * 0.5 + ((event.clientX - last.x) / dt) * 0.5;
        pointer.vy = pointer.vy * 0.5 + ((event.clientY - last.y) / dt) * 0.5;
      }

      last.x = event.clientX;
      last.y = event.clientY;
      last.t = now;
      last.on = true;
      start();
    };

    const onLeave = () => {
      last.on = false;
    };

    const onScroll = () => {
      scrolledAt = performance.now();
    };

    measure();
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);

    return () => {
      cancelAnimationFrame(id);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      nodes.forEach((node) => {
        node.style.transform = '';
        node.style.opacity = '';
      });
    };
  }, [enabled]);

  return { layerRef };
};
