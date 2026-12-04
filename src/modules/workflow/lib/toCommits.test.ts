import { describe, expect, it } from 'vitest';

import { toCommits } from './toCommits';

describe('toCommits', () => {
  it('keeps hash and time and drops other fields', () => {
    expect(
      toCommits([
        {
          hash: 'abcdef0',
          time: '2026-12-01T10:00:00+03:00',
          type: 'fix',
          scope: 'x',
          author: 'nobody'
        }
      ])
    ).toEqual([{ hash: 'abcdef0', time: '2026-12-01T10:00:00+03:00' }]);
  });

  it('skips broken records and non-arrays', () => {
    expect(toCommits({})).toEqual([]);
    expect(toCommits([null, { hash: 1 }, { hash: 'a' }])).toEqual([]);
  });
});
