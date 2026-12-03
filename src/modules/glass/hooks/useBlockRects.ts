import { useEffect, useState } from 'react';

import { XRAY_SELECTOR } from '../constants/layout';
import { isSameMeasure } from '../lib/isSameMeasure';
import { measureBlocks } from '../lib/measureBlocks';
import type { IBlocksMeasure } from '../types/glass.types';

export const useBlockRects = (): IBlocksMeasure | null => {
  const [measure, setMeasure] = useState<IBlocksMeasure | null>(null);

  useEffect(() => {
    const body = document.body;
    let frame = 0;
    let isDisposed = false;

    const update = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        const next = measureBlocks(body);

        setMeasure((prev) => (isSameMeasure(prev, next) ? prev : next));
      });
    };

    const observer = new ResizeObserver(update);

    observer.observe(body);
    document
      .querySelectorAll<HTMLElement>(XRAY_SELECTOR)
      .forEach((element) => observer.observe(element));

    window.addEventListener('resize', update);

    void document.fonts.ready.then(() => {
      if (!isDisposed) update();
    });

    update();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return measure;
};
