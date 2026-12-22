import { getHeaderHeight } from '@/lib/header';

import { XRAY_SELECTOR } from '@/modules/glass/constants/layout';
import {
  getContentRect,
  getContentRects
} from '@/modules/glass/lib/getContentRect';
import { getDocumentRect } from '@/modules/glass/lib/getDocumentRect';
import { readTokenPx } from '@/modules/glass/lib/readTokenPx';
import type { IBlocksMeasure } from '@/modules/glass/types/glass.types';

export function measureBlocks(body: HTMLElement): IBlocksMeasure {
  const items = Array.from(
    body.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
  ).flatMap((element) => {
    const id = element.dataset.xrayId;

    if (!id) return [];

    return [{ id, ...getContentRect(element, body) }];
  });

  const main = body.querySelector<HTMLElement>('main');
  const mainRect = main ? getDocumentRect(main, body) : null;
  const height = body.offsetHeight;

  return {
    items,
    tokens: {
      frameInset: readTokenPx('--glass-frame-inset'),
      frameRadius: readTokenPx('--glass-frame-radius'),
      gutter: readTokenPx('--gutter'),
      cardWidth: readTokenPx('--glass-card-width'),
      headerHeight: getHeaderHeight()
    },
    width: body.clientWidth,
    height,
    viewportHeight: window.innerHeight,
    contentBottom: mainRect ? mainRect.top + mainRect.height : height,
    obstacles: main ? getContentRects(main, body) : []
  };
}
