import { describe, expect, it } from 'vitest';

import { toCommits } from './toCommits';

describe('toCommits', () => {
  it('keeps valid records and drops unknown fields', () => {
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
    ).toEqual([
      {
        hash: 'abcdef0',
        time: '2026-12-01T10:00:00+03:00',
        type: 'fix',
        scope: 'x'
      }
    ]);
  });

  it('skips broken records and non-arrays', () => {
    expect(toCommits({})).toEqual([]);
    expect(
      toCommits([null, { hash: 1 }, { hash: 'a', time: 'b', type: 'wip' }])
    ).toEqual([]);
  });
});
