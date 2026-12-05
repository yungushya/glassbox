import type {
  ILeaderInput,
  ILeaderPath
} from '@/modules/glass/types/glass.types';

export function getLeaderPath({
  rect,
  cardLeft,
  cardAnchorY,
  gap,
  attachOffset
}: ILeaderInput): ILeaderPath {
  const endX = cardLeft;
  const startX = Math.min(rect.left + rect.width, cardLeft - gap);

  return {
    startX,
    startY: rect.top + Math.min(attachOffset, rect.height / 2),
    bendX: Math.max(startX, cardLeft - gap / 2),
    endX,
    endY: cardAnchorY
  };
}
