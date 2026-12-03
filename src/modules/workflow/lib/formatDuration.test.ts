import { describe, expect, it } from 'vitest';

import { splitDuration } from './formatDuration';

describe('splitDuration', () => {
  it('splits minutes into hours and minutes', () => {
    expect(splitDuration(0)).toEqual({ hours: 0, minutes: 0 });
    expect(splitDuration(45)).toEqual({ hours: 0, minutes: 45 });
    expect(splitDuration(125)).toEqual({ hours: 2, minutes: 5 });
  });
});
