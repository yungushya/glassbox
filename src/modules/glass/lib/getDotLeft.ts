import type { IRect } from '@/modules/glass/types/glass.types';

export function getDotLeft(rect: IRect, pageWidth: number, size: number) {
  return Math.max(0, Math.min(rect.left + rect.width - size, pageWidth - size));
}
