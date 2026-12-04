import { useEffect } from 'react';

import { DESKTOP_QUERY } from '@/constants/glass';

import { applyGlassInert, clearGlassInert } from '../lib/glassInert';
import { useGlassStore } from '../store/glassStore';

export const useGlassRoot = () => {
  const isActive = useGlassStore((state) => state.isActive);
  const deactivate = useGlassStore((state) => state.deactivate);

  useEffect(() => {
    if (!isActive) return;

    const root = document.documentElement;
    const body = document.body;
    let frame = 0;

    root.dataset.glass = 'on';

    const cards = window.matchMedia(DESKTOP_QUERY);
    const syncCards = () => {
      if (cards.matches) root.dataset.glassCards = '';
      else delete root.dataset.glassCards;
    };

    syncCards();
    cards.addEventListener('change', syncCards);
    applyGlassInert(body);

    const observer = new MutationObserver((mutations) => {
      const isOutsideLayer = mutations.some(
        (mutation) =>
          !(
            mutation.target instanceof Element &&
            mutation.target.closest('[data-glass-layer]')
          )
      );

      if (!isOutsideLayer) return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyGlassInert(body));
    });

    observer.observe(body, { childList: true, subtree: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;

      const layer = document.querySelector('[data-glass-layer]');

      if (layer?.contains(document.activeElement))
        document
          .querySelector<HTMLElement>('[data-site-header] [aria-pressed]')
          ?.focus();

      deactivate();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearGlassInert(body);
      cards.removeEventListener('change', syncCards);
      delete root.dataset.glassCards;
      delete root.dataset.glass;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isActive, deactivate]);
};
