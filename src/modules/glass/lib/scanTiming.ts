import { SCAN_SPEED_PX_PER_S } from '@/modules/glass/constants/scan';

interface IScanBlock {
  id: string;
  top: number;
  height: number;
}

export function getScanStep(deltaMs: number): number {
  const delta = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;

  return (delta / 1000) * SCAN_SPEED_PX_PER_S;
}

export function hasLineReached(block: IScanBlock, lineY: number): boolean {
  return lineY >= block.top;
}

export function hasLinePassed(block: IScanBlock, lineY: number): boolean {
  return lineY >= block.top + block.height;
}

export function getReachedIds(blocks: IScanBlock[], lineY: number): string[] {
  return blocks
    .filter((block) => hasLineReached(block, lineY))
    .map((block) => block.id);
}

export function getPassedIds(blocks: IScanBlock[], lineY: number): string[] {
  return blocks
    .filter((block) => hasLinePassed(block, lineY))
    .map((block) => block.id);
}
