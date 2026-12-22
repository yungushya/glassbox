import { useEffect, useRef } from 'react';

import { isLocaleSwitching } from '@/lib/localeSwitch';
import { proximityWeight } from '@/lib/textFx';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { FINE_HOVER_QUERY, TEXT_FX } from '@/constants/decor';
import { REDUCED_MOTION_QUERY, TOUCH_QUERY } from '@/constants/motion-queries';

const isGlass = () => document.documentElement.dataset.glass === 'on';

export const useTextFx = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const touch = useMediaQuery(TOUCH_QUERY);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const enabled = !touch && !reduced;

  useEffect(() => {
    const node = ref.current;

    if (!node || !enabled || isGlass() || isLocaleSwitching()) return;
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
  }, [enabled]);

  useEffect(() => {
    const node = ref.current;

    if (!node || !enabled) return;
    if (!window.matchMedia(FINE_HOVER_QUERY).matches) return;

    const letters = Array.from(node.querySelectorAll<HTMLElement>('[data-ch]'));
    let id = 0;
    let locked = false;
    let dirty = false;
    let px = 0;
    let py = 0;

    const lock = () => {
      if (locked) return;

      const widths = letters.map((el) => getComputedStyle(el).width);

      letters.forEach((el, index) => {
        el.style.width = widths[index] ?? '';
        el.style.textAlign = 'center';
      });
      locked = true;
    };

    const unlock = () => {
      letters.forEach((el) => {
        el.style.width = '';
        el.style.textAlign = '';
      });
      locked = false;
    };

    const rest = () => {
      if (!dirty) return;

      letters.forEach((el) => {
        el.style.fontVariationSettings = '';
      });
      dirty = false;
    };

    const frame = () => {
      id = 0;

      if (isGlass()) {
        rest();

        return;
      }

      const box = node.getBoundingClientRect();
      const reach = TEXT_FX.weightReach;
      const near =
        px > box.left - reach &&
        px < box.right + reach &&
        py > box.top - reach &&
        py < box.bottom + reach;

      if (!near) {
        rest();

        return;
      }

      lock();
      dirty = true;

      letters.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const distance = Math.hypot(
          rect.left + rect.width / 2 - px,
          rect.top + rect.height / 2 - py
        );

        el.style.fontVariationSettings = `'wght' ${proximityWeight(distance)}`;
      });
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      px = event.clientX;
      py = event.clientY;

      if (!id) id = requestAnimationFrame(frame);
    };

    const onLeave = () => {
      cancelAnimationFrame(id);
      id = 0;
      rest();
    };

    const onResize = () => {
      rest();
      unlock();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      rest();
      unlock();
    };
  }, [enabled]);

  return { ref };
};
