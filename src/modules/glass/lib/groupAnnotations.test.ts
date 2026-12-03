import { describe, expect, it } from 'vitest';

import {
  getGroupByBlockId,
  groupAnnotations
} from '@/modules/glass/lib/groupAnnotations';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

const makeAnnotation = (blockId: string, entryId: string): IAnnotation => ({
  blockId,
  entryId,
  title: entryId,
  author: 'ai',
  status: 'accepted',
  startedAt: '2026-01-01T00:00:00Z',
  endedAt: '2026-01-01T01:00:00Z',
  prompt: null,
  promptShort: null,
  aiMistakes: [],
  ownerFixes: [],
  checks: [],
  entriesCount: 1
});

describe('groupAnnotations', () => {
  it('returns empty list for empty input', () => {
    expect(groupAnnotations([], {})).toEqual([]);
  });

  it('makes one group for one block with entry', () => {
    const a = makeAnnotation('b1', 'A');
    const groups = groupAnnotations([{ id: 'b1', top: 0 }], { b1: a });

    expect(groups).toEqual([
      { id: 'entry:A', number: 1, annotation: a, blockIds: ['b1'] }
    ]);
  });

  it('merges three blocks of one entry into one group', () => {
    const groups = groupAnnotations(
      [
        { id: 'b1', top: 0 },
        { id: 'b2', top: 10 },
        { id: 'b3', top: 20 }
      ],
      {
        b1: makeAnnotation('b1', 'A'),
        b2: makeAnnotation('b2', 'A'),
        b3: makeAnnotation('b3', 'A')
      }
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.number).toBe(1);
    expect(groups[0]?.blockIds).toEqual(['b1', 'b2', 'b3']);
  });

  it('numbers alternating entries by first occurrence', () => {
    const groups = groupAnnotations(
      [
        { id: 'b1', top: 0 },
        { id: 'b2', top: 10 },
        { id: 'b3', top: 20 }
      ],
      {
        b1: makeAnnotation('b1', 'A'),
        b2: makeAnnotation('b2', 'B'),
        b3: makeAnnotation('b3', 'A')
      }
    );

    expect(groups.map((group) => group.id)).toEqual(['entry:A', 'entry:B']);
    expect(groups.map((group) => group.number)).toEqual([1, 2]);
    expect(groups[0]?.blockIds).toEqual(['b1', 'b3']);
    expect(groups[1]?.blockIds).toEqual(['b2']);
  });

  it('merges blocks without entry into one no-data group', () => {
    const groups = groupAnnotations(
      [
        { id: 'b1', top: 0 },
        { id: 'b2', top: 10 }
      ],
      {}
    );

    expect(groups).toEqual([
      { id: 'no-data', number: 1, annotation: null, blockIds: ['b1', 'b2'] }
    ]);
  });

  it('places no-data group at its first block among entries', () => {
    const groups = groupAnnotations(
      [
        { id: 'b1', top: 0 },
        { id: 'b2', top: 10 },
        { id: 'b3', top: 20 },
        { id: 'b4', top: 30 }
      ],
      {
        b1: makeAnnotation('b1', 'A'),
        b4: makeAnnotation('b4', 'B')
      }
    );

    expect(groups.map((group) => group.id)).toEqual([
      'entry:A',
      'no-data',
      'entry:B'
    ]);
    expect(groups[1]?.annotation).toBeNull();
    expect(groups[1]?.blockIds).toEqual(['b2', 'b3']);
    expect(groups.map((group) => group.number)).toEqual([1, 2, 3]);
  });

  it('sorts unsorted input by top', () => {
    const groups = groupAnnotations(
      [
        { id: 'b2', top: 50 },
        { id: 'b1', top: 10 }
      ],
      {
        b1: makeAnnotation('b1', 'A'),
        b2: makeAnnotation('b2', 'B')
      }
    );

    expect(groups.map((group) => group.id)).toEqual(['entry:A', 'entry:B']);
  });

  it('keeps input order for equal top', () => {
    const groups = groupAnnotations(
      [
        { id: 'b2', top: 10 },
        { id: 'b1', top: 10 },
        { id: 'b3', top: 10 }
      ],
      {}
    );

    expect(groups[0]?.blockIds).toEqual(['b2', 'b1', 'b3']);
  });
});

describe('getGroupByBlockId', () => {
  const groups = groupAnnotations(
    [
      { id: 'b1', top: 0 },
      { id: 'b2', top: 10 }
    ],
    { b1: makeAnnotation('b1', 'A') }
  );

  it('finds group containing block', () => {
    expect(getGroupByBlockId(groups, 'b2')?.id).toBe('no-data');
  });

  it('returns undefined for unknown block', () => {
    expect(getGroupByBlockId(groups, 'zzz')).toBeUndefined();
  });
});
