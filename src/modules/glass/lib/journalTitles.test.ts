import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { MAX_TITLE_LENGTH } from '@/modules/glass/constants/title';

interface IRawEntry {
  title: string;
  shortTitle?: string;
}

const WORKLOG_DIR = path.join(process.cwd(), 'worklog');

const entries = readdirSync(WORKLOG_DIR)
  .filter((name) => name.endsWith('.json'))
  .map((name) => ({
    name,
    raw: JSON.parse(
      readFileSync(path.join(WORKLOG_DIR, name), 'utf8')
    ) as IRawEntry
  }));

describe('journal titles', () => {
  it('reads at least one entry', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it.each(entries)('$name has a short displayed title', ({ raw }) => {
    const shortTitle = raw.shortTitle?.trim() ?? '';

    expect(shortTitle).not.toBe('');
    expect(shortTitle.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
    expect(shortTitle.length).toBeLessThanOrEqual(raw.title.length);
  });
});
