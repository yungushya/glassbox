import type { IBlocksMeasure } from '../types/glass.types';

export function isSameMeasure(
  a: IBlocksMeasure | null,
  b: IBlocksMeasure
): boolean {
  if (!a) return false;
  if (a.width !== b.width || a.height !== b.height) return false;
  if (a.items.length !== b.items.length) return false;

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
