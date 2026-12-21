import { useEffect, useRef } from 'react';

import { scrambleFrame } from '@/lib/textFx';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { FINE_HOVER_QUERY, TEXT_FX, type TTextEffect } from '@/constants/decor';
import { REDUCED_MOTION_QUERY, TOUCH_QUERY } from '@/constants/motion-queries';

const isGlass = () => document.documentElement.dataset.glass === 'on';

export const useTextFx = (effect: TTextEffect) => {
  const ref = useRef<HTMLSpanElement>(null);
  const touch = useMediaQuery(TOUCH_QUERY);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const enabled = !touch && !reduced;

  useEffect(() => {
    const node = ref.current;

    if (!node || !enabled || effect !== 'reveal' || isGlass()) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    node.dataset.fx = 'armed';

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        node.dataset.fx = 'in';
        observer.disconnect();
      },
      { threshold: TEXT_FX.revealAmount }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      delete node.dataset.fx;
    };
  }, [effect, enabled]);

  useEffect(() => {
    const node = ref.current;

    if (!node || !enabled || effect !== 'scramble') return;
    if (!window.matchMedia(FINE_HOVER_QUERY).matches) return;

    const letters = Array.from(node.querySelectorAll<HTMLElement>('[data-ch]'));
    const source = letters.map((el) => el.textContent ?? '');
    let id = 0;

    const restore = () => {
      letters.forEach((el, index) => {
        el.textContent = source[index] ?? '';
        el.style.width = '';
      });
    };

    const stop = () => {
      cancelAnimationFrame(id);
      id = 0;
      restore();
    };

    const run = () => {
      if (id || isGlass()) return;

      const widths = letters.map((el) => el.getBoundingClientRect().width);
      const start = performance.now();
      let lastDraw = 0;

      letters.forEach((el, index) => {
        el.style.width = `${widths[index] ?? 0}px`;
      });

      const tick = (now: number) => {
        const progress = (now - start) / TEXT_FX.scrambleDuration;

        if (progress >= 1 || isGlass()) {
          stop();

          return;
        }

        if (now - lastDraw >= TEXT_FX.scrambleMinFrame) {
          lastDraw = now;
          scrambleFrame(source, progress, Math.random).forEach(
            (char, index) => {
              const el = letters[index];

              if (el) el.textContent = char;
            }
          );
        }

        id = requestAnimationFrame(tick);
      };

      id = requestAnimationFrame(tick);
    };

    const host = node.parentElement ?? node;

    host.addEventListener('pointerenter', run);

    return () => {
      host.removeEventListener('pointerenter', run);
      stop();
    };
  }, [effect, enabled]);

  return { ref };
};
