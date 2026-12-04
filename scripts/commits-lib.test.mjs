import { describe, expect, it } from 'vitest';

import {
  FIELD_SEPARATOR,
  parseCommitLine,
  parseCommitLog,
  validateCommits
} from './commits-lib.mjs';

const line = (...parts) => parts.join(FIELD_SEPARATOR);

const HASH = 'f2ec554b3a05e75b16fc34706aee4a1edf59ec5d';
const RAW_TIME = '2026-12-04T07:57:48+06:00';
const TIME = '2026-12-04T01:57:48Z';

describe('parseCommitLine', () => {
  it('keeps only the short hash and the UTC time', () => {
    expect(parseCommitLine(line(HASH, RAW_TIME))).toEqual({
      hash: 'f2ec554',
      time: TIME
    });
  });

  it('never copies subject, author or email text', () => {
    const commit = parseCommitLine(
      line(HASH, RAW_TIME, 'feat(scope): add axis', 'Author', 'a@b.test')
    );

    expect(Object.keys(commit ?? {}).sort()).toEqual(['hash', 'time']);
  });

  it('skips broken lines', () => {
    expect(parseCommitLine('')).toBeNull();
    expect(parseCommitLine(line('zzz', TIME))).toBeNull();
    expect(parseCommitLine(line(HASH, 'yesterday'))).toBeNull();
  });
});

describe('parseCommitLog', () => {
  it('parses many lines and ignores blanks and carriage returns', () => {
    const log = [
      line(HASH, RAW_TIME),
      '',
      `${line('a1b2c3d4e5', RAW_TIME)}\r`
    ].join('\n');

    expect(parseCommitLog(log).map((commit) => commit.hash)).toEqual([
      'f2ec554',
      'a1b2c3d'
    ]);
  });
});

describe('validateCommits', () => {
  const valid = { hash: 'f2ec554', time: TIME };

  it('accepts valid records', () => {
    expect(validateCommits([valid, { hash: 'abcdef0', time: TIME }])).toEqual(
      []
    );
  });

  it('rejects subject, type, scope, author and any unknown field', () => {
    for (const key of ['subject', 'type', 'scope', 'author', 'email']) {
      expect(validateCommits([{ ...valid, [key]: 'x' }])).toHaveLength(1);
    }
  });

  it('rejects bad formats', () => {
    expect(validateCommits([{ ...valid, hash: 'F2EC554' }])).toHaveLength(1);
    expect(validateCommits([{ ...valid, time: 'вчера' }])).toHaveLength(1);
    expect(validateCommits({})).toHaveLength(1);
  });
});
