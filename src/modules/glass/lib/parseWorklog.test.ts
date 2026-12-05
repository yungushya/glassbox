import { describe, expect, it } from 'vitest';

import { parseWorklogEntry } from './parseWorklog';

const valid = {
  id: 'shell-landing',
  stage: 2,
  blockIds: ['hero', 7, 'how-order'],
  title: 'Каркас',
  author: 'ai',
  review: 'fixed-after-review',
  startedAt: '2026-12-03T07:48:39+06:00',
  endedAt: '2026-12-03T07:59:12+06:00',
  commits: ['abc', 1],
  agents: [{ name: 'reviewer', model: 'sonnet' }, { name: 'x' }, null],
  prompts: ['p1', 2],
  aiMistakes: ['m'],
  ownerFixes: [],
  checks: ['lint'],
  tools: ['pnpm'],
  tokens: null
};

describe('parseWorklogEntry', () => {
  it('uses shortTitle when given and falls back to title', () => {
    expect(
      parseWorklogEntry({ ...valid, shortTitle: 'Коротко' })?.shortTitle
    ).toBe('Коротко');
    expect(parseWorklogEntry(valid)?.shortTitle).toBe('Каркас');
    expect(parseWorklogEntry({ ...valid, shortTitle: '  ' })?.shortTitle).toBe(
      'Каркас'
    );
  });

  it('parses a valid entry and filters non-strings', () => {
    const entry = parseWorklogEntry(valid);

    expect(entry).not.toBeNull();
    expect(entry?.blockIds).toEqual(['hero', 'how-order']);
    expect(entry?.commits).toEqual(['abc']);
    expect(entry?.prompts).toEqual(['p1']);
    expect(entry?.agents).toEqual([{ name: 'reviewer', model: 'sonnet' }]);
    expect(entry?.tokens).toBeNull();
  });

  it('drops hidden placeholders from displayed lists', () => {
    const entry = parseWorklogEntry({
      ...valid,
      ownerFixes: ['[скрыто]', ' [скрыто] '],
      aiMistakes: ['real', '[скрыто]']
    });

    expect(entry?.ownerFixes).toEqual([]);
    expect(entry?.aiMistakes).toEqual(['real']);
  });

  it('keeps a non-empty promptShort and nulls the rest', () => {
    expect(
      parseWorklogEntry({ ...valid, promptShort: 'Кратко' })?.promptShort
    ).toBe('Кратко');
    expect(
      parseWorklogEntry({ ...valid, promptShort: '  ' })?.promptShort
    ).toBeNull();
    expect(parseWorklogEntry(valid)?.promptShort).toBeNull();
  });

  it('returns null for non-objects', () => {
    expect(parseWorklogEntry(null)).toBeNull();
    expect(parseWorklogEntry('x')).toBeNull();
    expect(parseWorklogEntry([])).toBeNull();
  });

  it('returns null when required fields are missing', () => {
    const rest: Record<string, unknown> = { ...valid };

    delete rest['id'];

    expect(parseWorklogEntry(rest)).toBeNull();
    expect(parseWorklogEntry({ ...valid, title: undefined })).toBeNull();
    expect(parseWorklogEntry({ ...valid, startedAt: undefined })).toBeNull();
    expect(parseWorklogEntry({ ...valid, stage: 'a' })).toBeNull();
  });

  it('returns null for unknown review or author', () => {
    expect(parseWorklogEntry({ ...valid, review: 'nope' })).toBeNull();
    expect(parseWorklogEntry({ ...valid, author: 'robot' })).toBeNull();
  });

  it('defaults missing arrays to empty and keeps numeric tokens', () => {
    const entry = parseWorklogEntry({
      id: 'a',
      stage: 1,
      title: 't',
      author: 'human',
      review: 'accepted',
      startedAt: 's',
      endedAt: 'e',
      tokens: 100
    });

    expect(entry?.blockIds).toEqual([]);
    expect(entry?.agents).toEqual([]);
    expect(entry?.tokens).toBe(100);
  });
});
