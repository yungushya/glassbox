import { describe, expect, it } from 'vitest';

import {
  FIELD_SEPARATOR,
  isSafeText,
  parseCommitLine,
  parseCommitLog,
  validateCommits
} from './commits-lib.mjs';

const line = (hash, time, subject) =>
  [hash, time, subject].join(FIELD_SEPARATOR);

const HASH = 'f2ec554b3a05e75b16fc34706aee4a1edf59ec5d';
const RAW_TIME = '2026-12-04T07:57:48+06:00';
const TIME = '2026-12-04T01:57:48Z';

describe('parseCommitLine', () => {
  it('parses type, scope and subject and shortens the hash', () => {
    expect(
      parseCommitLine(line(HASH, RAW_TIME, 'feat(timeline): add commit axis'))
    ).toEqual({
      hash: 'f2ec554',
      time: TIME,
      type: 'feat',
      scope: 'timeline',
      subject: 'add commit axis'
    });
  });

  it('omits scope when there is none', () => {
    const commit = parseCommitLine(
      line(HASH, RAW_TIME, 'fix: restore padding')
    );

    expect(commit).toEqual({
      hash: 'f2ec554',
      time: TIME,
      type: 'fix',
      subject: 'restore padding'
    });
    expect(commit).not.toHaveProperty('scope');
  });

  it('maps unknown types and plain subjects to other', () => {
    expect(parseCommitLine(line(HASH, RAW_TIME, 'wip: draft'))?.type).toBe(
      'other'
    );
    expect(
      parseCommitLine(line(HASH, RAW_TIME, 'initial commit'))
    ).toMatchObject({
      type: 'other',
      subject: 'initial commit'
    });
  });

  it('accepts the breaking change marker', () => {
    expect(
      parseCommitLine(line(HASH, RAW_TIME, 'feat!: new axis'))
    ).toMatchObject({
      type: 'feat',
      subject: 'new axis'
    });
  });

  it('drops the subject when it has a forbidden phrase', () => {
    const commit = parseCommitLine(
      line(HASH, RAW_TIME, 'docs: это тестовое задание')
    );

    expect(commit).toEqual({ hash: 'f2ec554', time: TIME, type: 'docs' });
  });

  it('drops the subject with contacts, links and co-author lines', () => {
    const subjects = [
      'docs: write to person@mail.test',
      'docs: see https://t.me/some_name',
      'chore: Co-Authored-By trailer',
      'chore: thanks @someone'
    ];

    for (const subject of subjects) {
      expect(parseCommitLine(line(HASH, RAW_TIME, subject))).not.toHaveProperty(
        'subject'
      );
    }
  });

  it('drops the subject and scope with a nick from the extra stop words', () => {
    const commit = parseCommitLine(
      line(HASH, RAW_TIME, 'fix(somenick): patch somenick config'),
      ['somenick']
    );

    expect(commit).toEqual({ hash: 'f2ec554', time: TIME, type: 'fix' });
  });

  it('never copies author, email or trailer text', () => {
    const commit = parseCommitLine(
      [HASH, RAW_TIME, 'feat: add axis', 'Author', 'a@b.test'].join(
        FIELD_SEPARATOR
      )
    );

    expect(Object.keys(commit ?? {}).sort()).toEqual([
      'hash',
      'subject',
      'time',
      'type'
    ]);
  });

  it('skips broken lines', () => {
    expect(parseCommitLine('')).toBeNull();
    expect(parseCommitLine(line('zzz', TIME, 'fix: x'))).toBeNull();
    expect(parseCommitLine(line(HASH, 'yesterday', 'fix: x'))).toBeNull();
  });

  it('drops a scope that does not fit the format', () => {
    expect(
      parseCommitLine(line(HASH, RAW_TIME, 'fix(Some Scope): x'))
    ).not.toHaveProperty('scope');
  });
});

describe('parseCommitLog', () => {
  it('parses many lines and ignores blanks and carriage returns', () => {
    const log = [
      line(HASH, RAW_TIME, 'feat: one'),
      '',
      `${line('a1b2c3d4e5', RAW_TIME, 'fix: two')}\r`
    ].join('\n');

    expect(parseCommitLog(log).map((commit) => commit.hash)).toEqual([
      'f2ec554',
      'a1b2c3d'
    ]);
  });
});

describe('isSafeText', () => {
  it('accepts a clean subject and rejects empty text', () => {
    expect(isSafeText('add commit axis')).toBe(true);
    expect(isSafeText('')).toBe(false);
  });
});

describe('validateCommits', () => {
  const valid = {
    hash: 'f2ec554',
    time: TIME,
    type: 'feat',
    scope: 'timeline',
    subject: 'add axis'
  };

  it('accepts valid records', () => {
    expect(
      validateCommits([valid, { hash: 'abcdef0', time: TIME, type: 'other' }])
    ).toEqual([]);
  });

  it('rejects author, email and unknown fields', () => {
    expect(validateCommits([{ ...valid, author: 'x' }])).toHaveLength(1);
    expect(validateCommits([{ ...valid, email: 'x' }])).toHaveLength(1);
  });

  it('rejects at signs, stop phrases and bad formats', () => {
    expect(
      validateCommits([{ ...valid, subject: 'ping @someone' }])
    ).toHaveLength(1);
    expect(
      validateCommits([{ ...valid, subject: 'это тестовое задание' }])
    ).toHaveLength(1);
    expect(validateCommits([{ ...valid, hash: 'F2EC554' }])).toHaveLength(1);
    expect(validateCommits([{ ...valid, time: 'вчера' }])).toHaveLength(1);
    expect(validateCommits([{ ...valid, type: 'wip' }])).toHaveLength(1);
    expect(validateCommits({})).toHaveLength(1);
  });
});
