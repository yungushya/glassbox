import type { IRect, ISpan } from '@/modules/glass/types/glass.types';

export function getObstacleSpans(
  rects: IRect[],
  cardLeft: number,
  gap: number
): ISpan[] {
  return rects
    .filter(
      (rect) =>
        rect.width > 0 &&
        rect.height > 0 &&
        rect.left + rect.width > cardLeft - gap
    )
    .map((rect) => ({ top: rect.top, bottom: rect.top + rect.height }))
    .sort((a, b) => a.top - b.top);
}
