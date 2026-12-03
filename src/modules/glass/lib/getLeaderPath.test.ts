import { describe, expect, it } from 'vitest';

import { getLeaderPath } from './getLeaderPath';

const base = {
  rect: { top: 100, left: 40, width: 300, height: 200 },
  cardLeft: 700,
  cardAnchorY: 140,
  gap: 16,
  attachOffset: 20
};

describe('getLeaderPath', () => {
  it('starts at the right edge of the block and ends at the card edge', () => {
    expect(getLeaderPath(base)).toEqual({
      startX: 340,
      startY: 120,
      bendX: 692,
      endX: 700,
      endY: 140
    });
  });

  it('uses half of a short block as the anchor offset', () => {
    expect(
      getLeaderPath({ ...base, rect: { ...base.rect, height: 24 } }).startY
    ).toBe(112);
  });

  it('moves the start back when the block reaches under the card', () => {
    const path = getLeaderPath({
      ...base,
      rect: { ...base.rect, left: 500, width: 400 }
    });

    expect(path.startX).toBe(684);
    expect(path.bendX).toBe(692);
    expect(path.endX).toBe(700);
  });
});
