import { describe, expect, it } from 'vitest';

import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

import { buildAnnotations } from './buildAnnotations';

const entry = (over: Partial<IWorklogEntry>): IWorklogEntry => ({
  id: 'e',
  stage: 1,
  blockIds: [],
  title: 't',
  shortTitle: 't',
  author: 'ai',
  review: 'accepted',
  startedAt: '2026-12-03T07:00:00+06:00',
  endedAt: '2026-12-03T08:00:00+06:00',
  commits: [],
  agents: [],
  prompts: [],
  promptShort: null,
  aiMistakes: [],
  ownerFixes: [],
  checks: [],
  tools: [],
  tokens: null,
  ...over
});

describe('buildAnnotations', () => {
  it('returns empty object for no entries', () => {
    expect(buildAnnotations([])).toEqual({});
  });

  it('skips entries with empty blockIds', () => {
    expect(buildAnnotations([entry({ blockIds: [] })])).toEqual({});
  });

  it('maps review to status and takes first prompt', () => {
    const result = buildAnnotations([
      entry({
        id: 'a',
        blockIds: ['hero'],
        review: 'fixed-after-review',
        prompts: ['first', 'second'],
        promptShort: 'short',
        aiMistakes: ['m'],
        ownerFixes: ['f'],
        checks: ['c']
      }),
      entry({ id: 'b', blockIds: ['x'], review: 'rewritten' })
    ]);

    expect(result['hero']).toMatchObject({
      blockId: 'hero',
      entryId: 'a',
      status: 'fixed',
      prompt: 'first',
      promptShort: 'short',
      aiMistakes: ['m'],
      ownerFixes: ['f'],
      checks: ['c'],
      entriesCount: 1
    });
    expect(result['x']?.status).toBe('rewritten');
    expect(result['x']?.prompt).toBeNull();
  });

  it('picks the latest entry per block and counts entries', () => {
    const entries = [
      entry({
        id: 'old',
        blockIds: ['hero'],
        startedAt: '2026-12-01T10:00:00+06:00'
      }),
      entry({
        id: 'new',
        blockIds: ['hero', 'footer'],
        startedAt: '2026-12-03T10:00:00+06:00'
      }),
      entry({
        id: 'mid',
        blockIds: ['hero'],
        startedAt: '2026-12-02T10:00:00+06:00'
      })
    ];

    const result = buildAnnotations(entries);

    expect(result['hero']?.entryId).toBe('new');
    expect(result['hero']?.entriesCount).toBe(3);
    expect(result['footer']?.entriesCount).toBe(1);
    expect(buildAnnotations([...entries].reverse())).toEqual(result);
  });
});
