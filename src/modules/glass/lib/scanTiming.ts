import { DURATION_MS } from '@/constants/motion';

import { SCAN_MAX_FACTOR, SCAN_PX_PER_BASE } from '../constants/scan';

const MS_IN_SECOND = 1000;

export function getScanDuration(totalHeightPx: number): number {
  const height = Number.isFinite(totalHeightPx)
    ? Math.max(0, totalHeightPx)
    : 0;
  const factor = Math.min(
    SCAN_MAX_FACTOR,
    Math.max(1, height / SCAN_PX_PER_BASE)
  );

  return (DURATION_MS.scan * factor) / MS_IN_SECOND;
}
