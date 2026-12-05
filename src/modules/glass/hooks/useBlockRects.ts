import { useEffect, useState } from 'react';

import {
  RESIZABLE_CONTENT_SELECTOR,
  XRAY_SELECTOR
} from '@/modules/glass/constants/layout';
import { isSameMeasure } from '@/modules/glass/lib/isSameMeasure';
import { measureBlocks } from '@/modules/glass/lib/measureBlocks';
import type { IBlocksMeasure } from '@/modules/glass/types/glass.types';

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
    document.querySelectorAll<Element>(XRAY_SELECTOR).forEach((element) => {
      observer.observe(element);
      element
        .querySelectorAll<Element>(RESIZABLE_CONTENT_SELECTOR)
        .forEach((content) => observer.observe(content));
    });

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
