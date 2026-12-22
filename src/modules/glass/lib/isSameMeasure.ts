import type { IBlocksMeasure, IRect } from '@/modules/glass/types/glass.types';

const isSameRect = (a: IRect, b: IRect | undefined) =>
  !!b &&
  a.top === b.top &&
  a.left === b.left &&
  a.width === b.width &&
  a.height === b.height;

export function isSameMeasure(
  a: IBlocksMeasure | null,
  b: IBlocksMeasure
): boolean {
  if (!a) return false;
  if (a.width !== b.width || a.height !== b.height) return false;
  if (a.contentBottom !== b.contentBottom) return false;
  if (a.viewportHeight !== b.viewportHeight) return false;
  if (a.items.length !== b.items.length) return false;
  if (a.obstacles.length !== b.obstacles.length) return false;
  if (!a.obstacles.every((rect, index) => isSameRect(rect, b.obstacles[index])))
    return false;

  return a.items.every((item, index) => {
    const other = b.items[index];

    return (
      !!other &&
      item.id === other.id &&
      item.top === other.top &&
      item.left === other.left &&
      item.width === other.width &&
      item.height === other.height
    );
  });
}
