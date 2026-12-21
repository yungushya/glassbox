import { describe, expect, it } from 'vitest';

import { packColor } from './canvasColor';

describe('packColor', () => {
  it('packs hex into little-endian abgr with opaque alpha', () => {
    expect(packColor('#2236ff')).toBe(0xffff3622);
  });

  it('keeps black and white', () => {
    expect(packColor('#000000')).toBe(0xff000000);
    expect(packColor('#ffffff')).toBe(0xffffffff);
  });
});
