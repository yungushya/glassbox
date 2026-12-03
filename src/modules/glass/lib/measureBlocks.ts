import { getHeaderHeight } from '@/lib/header';

import { XRAY_SELECTOR } from '../constants/layout';
import type { IBlocksMeasure } from '../types/glass.types';
import { getContentRect } from './getContentRect';
import { readTokenPx } from './readTokenPx';

export function measureBlocks(body: HTMLElement): IBlocksMeasure {
  const items = Array.from(
    body.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
  ).flatMap((element) => {
    const id = element.dataset.xrayId;

    if (!id) return [];

    return [{ id, ...getContentRect(element, body) }];
  });

  return {
    items,
    tokens: {
      frameInset: readTokenPx('--glass-frame-inset'),
      gutter: readTokenPx('--gutter'),
      cardWidth: readTokenPx('--glass-card-width'),
      headerHeight: getHeaderHeight()
    },
    width: body.clientWidth,
    height: body.offsetHeight
  };
}
