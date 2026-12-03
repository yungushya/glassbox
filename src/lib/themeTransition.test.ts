import { describe, expect, it } from 'vitest';

import { getRevealRadius } from '@/lib/themeTransition';

describe('getRevealRadius', () => {
  it('reaches the farthest corner from the top left', () => {
    expect(getRevealRadius({ x: 0, y: 0 }, 300, 400)).toBe(500);
  });

  it('reaches the farthest corner from the bottom right', () => {
    expect(getRevealRadius({ x: 300, y: 400 }, 300, 400)).toBe(500);
  });

  it('uses the larger half from the center', () => {
    expect(getRevealRadius({ x: 150, y: 200 }, 300, 400)).toBe(250);
  });
});
