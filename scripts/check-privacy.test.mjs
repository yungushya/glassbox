import { describe, expect, it } from 'vitest';

import { isInScope, scanText } from './check-privacy.mjs';

const rules = (text) => scanText(text).map((issue) => issue.rule);

describe('scanText', () => {
  it('returns nothing for clean text', () => {
    expect(
      scanText('Журнал процесса без контактов. Почта в форме: name@example.ru')
    ).toEqual([]);
  });

  it('finds telegram links', () => {
    expect(rules('пишите в https://t.me/some_name')).toEqual(['telegram']);
    expect(rules('ссылка telegram.me/some_name')).toEqual(['telegram']);
  });

  it('finds mailto links and email addresses', () => {
    expect(rules('<a href="mailto:person@mail.test">')).toContain('mailto');
    expect(rules('пишите на person@mail.test')).toEqual(['email']);
  });

  it('finds github profile links but not the bare domain or service paths', () => {
    expect(rules('см. github.com/some-user')).toEqual(['github-profile']);
    expect(rules('проверка github.com в HTML')).toEqual([]);
    expect(rules('uses github.com/actions/checkout')).toEqual([]);
  });

  it('finds service phrases', () => {
    expect(rules('это тестовое задание')).toEqual(['service-phrase']);
    expect(rules('как в тестовом')).toEqual(['service-phrase']);
  });

  it('finds phrases split across lines', () => {
    expect(scanText('это тестовое\nзадание')).toMatchObject([
      { rule: 'service-phrase', line: 1 }
    ]);
    expect(rules('как в\nтестовом')).toEqual(['service-phrase']);
  });

  it('finds phrases split by an escaped newline in json', () => {
    expect(rules('"это тестовое\\nзадание"')).toEqual(['service-phrase']);
  });

  it('finds social profile links', () => {
    expect(rules('linkedin.com/in/some-user')).toEqual(['social-profile']);
    expect(rules('vk.com/some_user')).toEqual(['social-profile']);
    expect(rules('hh.ru/resume/abc')).toEqual(['social-profile']);
  });

  it('reports the line number and a short match', () => {
    const [issue] = scanText('первая строка\nвторая t.me/x_user строка');

    expect(issue).toMatchObject({ line: 2, rule: 'telegram' });
    expect(issue?.match).toContain('t.me');
  });
});

describe('isInScope', () => {
  it('accepts published text files and rejects others', () => {
    expect(isInScope('worklog/001-a.json')).toBe(true);
    expect(isInScope('AI_WORKLOG.md')).toBe(true);
    expect(isInScope('src/messages/ru.json')).toBe(true);
    expect(isInScope('README.md')).toBe(true);
    expect(isInScope('public/og.png')).toBe(false);
    expect(isInScope('e2e/home.spec.ts')).toBe(false);
    expect(isInScope('scripts/check-privacy.mjs')).toBe(false);
  });
});
