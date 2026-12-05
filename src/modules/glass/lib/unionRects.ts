import type { IRect } from '@/modules/glass/types/glass.types';

export function unionRects(rects: IRect[]): IRect | null {
  const filled = rects.filter((rect) => rect.width > 0 && rect.height > 0);

  if (filled.length === 0) return null;

  const top = Math.min(...filled.map((rect) => rect.top));
  const left = Math.min(...filled.map((rect) => rect.left));
  const bottom = Math.max(...filled.map((rect) => rect.top + rect.height));
  const right = Math.max(...filled.map((rect) => rect.left + rect.width));

  return { top, left, width: right - left, height: bottom - top };
}
