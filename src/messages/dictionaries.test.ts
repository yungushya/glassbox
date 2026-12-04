import { describe, expect, it } from 'vitest';

import en from './en.json';
import ru from './ru.json';

type TTree = { [key: string]: string | TTree };

const flatten = (tree: TTree, prefix = ''): Record<string, string> =>
  Object.entries(tree).reduce<Record<string, string>>(
    (result, [key, value]) =>
      typeof value === 'string'
        ? { ...result, [`${prefix}${key}`]: value }
        : { ...result, ...flatten(value, `${prefix}${key}.`) },
    {}
  );

const ruFlat = flatten(ru);
const enFlat = flatten(en);

const getPlaceholders = (value: string) =>
  [...value.matchAll(/\{(\w+)/g)].map((match) => match[1]).sort();

describe('dictionaries', () => {
  it('has the same keys in ru and en', () => {
    expect(Object.keys(enFlat).sort()).toEqual(Object.keys(ruFlat).sort());
  });

  it('has no empty values', () => {
    for (const [dictionary, flat] of [
      ['ru', ruFlat],
      ['en', enFlat]
    ] as const) {
      const empty = Object.entries(flat)
        .filter(([, value]) => value.trim() === '')
        .map(([key]) => `${dictionary}:${key}`);

      expect(empty).toEqual([]);
    }
  });

  it('keeps the same placeholders in every message', () => {
    const broken = Object.keys(ruFlat).filter(
      (key) =>
        JSON.stringify(getPlaceholders(ruFlat[key] ?? '')) !==
        JSON.stringify(getPlaceholders(enFlat[key] ?? ''))
    );

    expect(broken).toEqual([]);
  });

  it('has no cyrillic in the english dictionary', () => {
    const found = Object.entries(enFlat)
      .filter(([, value]) => /[А-Яа-яЁё]/.test(value))
      .map(([key]) => key);

    expect(found).toEqual([]);
  });

  it('has no long dashes and no letter yo in the interface texts', () => {
    for (const flat of [ruFlat, enFlat]) {
      const found = Object.entries(flat)
        .filter(([, value]) => /[—ёЁ]/.test(value))
        .map(([key]) => key);

      expect(found).toEqual([]);
    }
  });
});
