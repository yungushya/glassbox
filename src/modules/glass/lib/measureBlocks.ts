import { XRAY_SELECTOR } from '../constants/layout';
import type { IBlocksMeasure } from '../types/glass.types';
import { getDocumentRect } from './getDocumentRect';

export function measureBlocks(body: HTMLElement): IBlocksMeasure {
  const items = Array.from(
    body.querySelectorAll<HTMLElement>(XRAY_SELECTOR)
  ).flatMap((element) => {
    const id = element.dataset.xrayId;

    if (!id) return [];

    return [{ id, ...getDocumentRect(element, body) }];
  });

  return { items, width: body.clientWidth, height: body.offsetHeight };
}
