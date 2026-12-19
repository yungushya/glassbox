import { describe, expect, it } from 'vitest';

import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import { groupNotesByStage } from '@/modules/workflow/lib/groupNotesByStage';

const entry = (patch: Partial<IWorklogEntry>): IWorklogEntry => ({
  id: 'e',
  stage: 1,
  blockIds: [],
  title: 't',
  shortTitle: 't',
  author: 'ai',
  review: 'accepted',
  startedAt: '2026-01-01T10:00:00+06:00',
  endedAt: '2026-01-01T10:30:00+06:00',
  commits: [],
  agents: [],
  prompts: [],
  promptShort: null,
  aiMistakes: [],
  ownerFixes: [],
  checks: [],
  tools: [],
  tokens: null,
  ...patch
});

describe('groupNotesByStage', () => {
  it('returns nothing when no entry has notes', () => {
    expect(groupNotesByStage([entry({}), entry({ stage: 2 })])).toEqual([]);
  });

  it('groups mistakes and fixes by stage in ascending order', () => {
    const result = groupNotesByStage([
      entry({ id: 'b', stage: 3, aiMistakes: ['m1', 'm2'] }),
      entry({ id: 'a', stage: 1, ownerFixes: ['f1'] }),
      entry({ id: 'c', stage: 3, aiMistakes: ['m3'], ownerFixes: ['f2'] })
    ]);

    expect(result.map((item) => item.stage)).toEqual([1, 3]);
    expect(result[1]).toMatchObject({
      aiMistakes: 3,
      ownerFixes: 1
    });
    expect(result[1]?.entries.map((item) => item.id)).toEqual(['b', 'c']);
  });

  it('totals equal the sums over the source entries', () => {
    const entries = [
      entry({ stage: 1, aiMistakes: ['a'] }),
      entry({ stage: 2, aiMistakes: ['b', 'c'], ownerFixes: ['d'] }),
      entry({ stage: 2 })
    ];
    const result = groupNotesByStage(entries);

    expect(result.reduce((sum, item) => sum + item.aiMistakes, 0)).toBe(3);
    expect(result.reduce((sum, item) => sum + item.ownerFixes, 0)).toBe(1);
  });
});
