import { useEffect } from 'react';

import { useGlassStore } from '../store/glassStore';

export const useGlassRoot = () => {
  const isActive = useGlassStore((state) => state.isActive);
  const deactivate = useGlassStore((state) => state.deactivate);

  useEffect(() => {
    if (!isActive) return;

    const root = document.documentElement;

    root.dataset.glass = 'on';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;

      deactivate();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      delete root.dataset.glass;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isActive, deactivate]);
};
