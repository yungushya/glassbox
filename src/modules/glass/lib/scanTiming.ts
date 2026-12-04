import { SCAN_SPEED_PX_PER_S } from '../constants/scan';

export function getScanDuration(distancePx: number): number {
  const distance = Number.isFinite(distancePx) ? Math.max(0, distancePx) : 0;

  return distance / SCAN_SPEED_PX_PER_S;
}

export function getScannedIds(
  blocks: { id: string; top: number; height: number }[],
  lineY: number
): string[] {
  return blocks
    .filter((block) => block.top + block.height <= lineY)
    .map((block) => block.id);
}
