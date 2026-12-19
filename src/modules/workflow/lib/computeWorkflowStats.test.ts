import { describe, expect, it } from 'vitest';

import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';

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

describe('computeWorkflowStats', () => {
  it('returns zeros for an empty journal', () => {
    const stats = computeWorkflowStats([]);

    expect(stats).toEqual({
      entries: 0,
      aiMistakes: 0,
      ownerFixes: 0,
      checks: 0,
      prompts: 0,
      commits: 0,
      minutes: 0,
      authors: { ai: 0, human: 0, mixed: 0 },
      reviews: { accepted: 0, 'fixed-after-review': 0, rewritten: 0 },
      stages: [],
      agents: [],
      models: [],
      tools: []
    });
  });

  it('counts entries by author and by review value', () => {
    const stats = computeWorkflowStats([
      entry({ author: 'ai', review: 'accepted' }),
      entry({ author: 'ai', review: 'fixed-after-review' }),
      entry({ author: 'mixed', review: 'fixed-after-review' }),
      entry({ author: 'human', review: 'rewritten' })
    ]);

    expect(stats.authors).toEqual({ ai: 2, human: 1, mixed: 1 });
    expect(stats.reviews).toEqual({
      accepted: 1,
      'fixed-after-review': 2,
      rewritten: 1
    });
  });

  it('counts mistakes, fixes, checks and prompts across entries', () => {
    const stats = computeWorkflowStats([
      entry({
        aiMistakes: ['a', 'b'],
        ownerFixes: ['x'],
        checks: ['1', '2', '3'],
        prompts: ['p']
      }),
      entry({ aiMistakes: ['c'], checks: ['4'] })
    ]);

    expect(stats.entries).toBe(2);
    expect(stats.aiMistakes).toBe(3);
    expect(stats.ownerFixes).toBe(1);
    expect(stats.checks).toBe(4);
    expect(stats.prompts).toBe(1);
  });

  it('counts unique commits only', () => {
    const stats = computeWorkflowStats([
      entry({ commits: ['a1', 'b2'] }),
      entry({ commits: ['b2', 'c3'] })
    ]);

    expect(stats.commits).toBe(3);
  });

  it('does not double count overlapping time', () => {
    const stats = computeWorkflowStats([
      entry({
        startedAt: '2026-01-01T10:00:00+06:00',
        endedAt: '2026-01-01T10:30:00+06:00'
      }),
      entry({
        startedAt: '2026-01-01T10:20:00+06:00',
        endedAt: '2026-01-01T11:00:00+06:00'
      }),
      entry({
        startedAt: '2026-01-01T12:00:00+06:00',
        endedAt: '2026-01-01T12:15:00+06:00'
      })
    ]);

    expect(stats.minutes).toBe(75);
  });

  it('ignores entries with broken or reversed time', () => {
    const stats = computeWorkflowStats([
      entry({ startedAt: 'x', endedAt: 'y' }),
      entry({
        startedAt: '2026-01-01T11:00:00+06:00',
        endedAt: '2026-01-01T10:00:00+06:00'
      }),
      entry({})
    ]);

    expect(stats.minutes).toBe(30);
    expect(stats.entries).toBe(3);
  });

  it('groups by stage in ascending order with own time', () => {
    const stats = computeWorkflowStats([
      entry({ stage: 2, aiMistakes: ['m'] }),
      entry({
        stage: 1,
        ownerFixes: ['f'],
        startedAt: '2026-01-01T09:00:00+06:00',
        endedAt: '2026-01-01T09:10:00+06:00'
      }),
      entry({ stage: 2, checks: ['c'] })
    ]);

    expect(stats.stages.map((item) => item.stage)).toEqual([1, 2]);
    expect(stats.stages[0]).toEqual({
      stage: 1,
      entries: 1,
      minutes: 10,
      aiMistakes: 0,
      ownerFixes: 1,
      checks: 0
    });
    expect(stats.stages[1]).toMatchObject({
      stage: 2,
      entries: 2,
      minutes: 30,
      aiMistakes: 1,
      checks: 1
    });
  });

  it('lists agents with entry counts and unique models', () => {
    const stats = computeWorkflowStats([
      entry({ agents: [{ name: 'reviewer', model: 'sonnet' }] }),
      entry({
        agents: [
          { name: 'reviewer', model: 'sonnet' },
          { name: 'critic', model: 'opus' }
        ]
      })
    ]);

    expect(stats.agents).toEqual([
      { name: 'reviewer', model: 'sonnet', entries: 2 },
      { name: 'critic', model: 'opus', entries: 1 }
    ]);
    expect(stats.models).toEqual(['sonnet', 'opus']);
  });

  it('lists unique tools in first seen order', () => {
    const stats = computeWorkflowStats([
      entry({ tools: ['A', 'B'] }),
      entry({ tools: ['B', 'C'] })
    ]);

    expect(stats.tools).toEqual(['A', 'B', 'C']);
  });
});
