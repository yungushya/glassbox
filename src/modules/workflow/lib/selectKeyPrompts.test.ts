import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { parseWorklogEntry } from '@/modules/glass/lib/parseWorklog';
import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

import { KEY_PROMPT_IDS } from '../constants/workflow';
import { isNeutralPrompt, selectKeyPrompts } from './selectKeyPrompts';

const entry = (patch: Partial<IWorklogEntry>): IWorklogEntry => ({
  id: 'e',
  stage: 1,
  blockIds: [],
  title: 't',
  author: 'ai',
  review: 'accepted',
  startedAt: '2026-01-01T10:00:00+06:00',
  endedAt: '2026-01-01T10:30:00+06:00',
  commits: [],
  agents: [],
  prompts: ['Выполнить этап'],
  promptShort: 'Кратко',
  aiMistakes: [],
  ownerFixes: [],
  checks: [],
  tools: [],
  tokens: null,
  ...patch
});

const readRealEntries = () => {
  const dir = path.join(process.cwd(), 'worklog');

  return readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) =>
      parseWorklogEntry(JSON.parse(readFileSync(path.join(dir, name), 'utf8')))
    )
    .filter((item): item is IWorklogEntry => item !== null);
};

describe('isNeutralPrompt', () => {
  it('accepts a neutral instruction', () => {
    expect(isNeutralPrompt('Прочитай CLAUDE.md и выполни этап 1')).toBe(true);
  });

  it('rejects colloquial wording', () => {
    expect(isNeutralPrompt('это тогда фигня какая то')).toBe(false);
    expect(isNeutralPrompt('ну и сделай кнопку')).toBe(false);
  });

  it('does not react to letters inside longer words', () => {
    expect(isNeutralPrompt('команду date и функцию')).toBe(true);
  });
});

describe('selectKeyPrompts', () => {
  it('returns the first prompt of the listed entries ordered by stage', () => {
    const result = selectKeyPrompts(
      [
        entry({ id: 'b', stage: 3, prompts: ['второй'] }),
        entry({ id: 'a', stage: 1, prompts: ['первый', 'лишний'] })
      ],
      ['b', 'a']
    );

    expect(result.map((item) => item.id)).toEqual(['a', 'b']);
    expect(result[0]?.prompt).toBe('первый');
  });

  it('skips unknown ids, entries without a short text and empty prompts', () => {
    const result = selectKeyPrompts(
      [
        entry({ id: 'a', promptShort: null }),
        entry({ id: 'b', prompts: [] }),
        entry({ id: 'c', prompts: ['  '] }),
        entry({ id: 'd' })
      ],
      ['a', 'b', 'c', 'd', 'missing']
    );

    expect(result.map((item) => item.id)).toEqual(['d']);
  });

  it('skips colloquial originals and duplicate texts', () => {
    const result = selectKeyPrompts(
      [
        entry({ id: 'a', prompts: ['фигня какая то'] }),
        entry({ id: 'b', prompts: ['один и тот же'] }),
        entry({ id: 'c', stage: 2, prompts: ['один и тот же'] })
      ],
      ['a', 'b', 'c']
    );

    expect(result.map((item) => item.id)).toEqual(['b']);
  });

  it('does not change the original text', () => {
    const original = '  Этап 1.\nПрочитай файлы.  ';
    const [item] = selectKeyPrompts(
      [entry({ id: 'a', prompts: [original] })],
      ['a']
    );

    expect(item?.prompt).toBe(original);
  });

  it('resolves every configured key prompt from the real journal', () => {
    const entries = readRealEntries();
    const result = selectKeyPrompts(entries, KEY_PROMPT_IDS);

    expect(result.length).toBeGreaterThanOrEqual(5);
    expect(result.length).toBeLessThanOrEqual(7);
    expect(new Set(result.map((item) => item.stage)).size).toBe(result.length);
  });
});
