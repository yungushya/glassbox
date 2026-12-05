import type { IRect } from '@/modules/glass/types/glass.types';

export function clipRect(rect: IRect, clip: IRect | null): IRect | null {
  if (!clip) return rect;

  const top = Math.max(rect.top, clip.top);
  const left = Math.max(rect.left, clip.left);
  const bottom = Math.min(rect.top + rect.height, clip.top + clip.height);
  const right = Math.min(rect.left + rect.width, clip.left + clip.width);

  if (right <= left || bottom <= top) return null;

  return { top, left, width: right - left, height: bottom - top };
}
