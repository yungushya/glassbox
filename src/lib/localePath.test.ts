import { describe, expect, it } from 'vitest';

import {
  getAlternatePath,
  getPathLocale,
  localizePath,
  stripLocale
} from './localePath';

describe('getPathLocale', () => {
  it('detects the english prefix only as a whole segment', () => {
    expect(getPathLocale('/en')).toBe('en');
    expect(getPathLocale('/en/orders')).toBe('en');
    expect(getPathLocale('/')).toBe('ru');
    expect(getPathLocale('/orders')).toBe('ru');
    expect(getPathLocale('/entries')).toBe('ru');
  });
});

describe('stripLocale', () => {
  it('removes the prefix and keeps the root', () => {
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/en/orders/table')).toBe('/orders/table');
    expect(stripLocale('/orders')).toBe('/orders');
  });
});

describe('localizePath', () => {
  it('leaves russian paths unprefixed', () => {
    expect(localizePath('/orders', 'ru')).toBe('/orders');
    expect(localizePath('/en/orders', 'ru')).toBe('/orders');
    expect(localizePath('/en', 'ru')).toBe('/');
  });

  it('prefixes english paths without doubling', () => {
    expect(localizePath('/', 'en')).toBe('/en');
    expect(localizePath('/orders', 'en')).toBe('/en/orders');
    expect(localizePath('/en/orders', 'en')).toBe('/en/orders');
  });

  it('keeps the hash and the query', () => {
    expect(localizePath('/#how', 'en')).toBe('/en#how');
    expect(localizePath('/ai-workflow#workflow-prompts', 'en')).toBe(
      '/en/ai-workflow#workflow-prompts'
    );
    expect(localizePath('/orders/table?q=a', 'en')).toBe(
      '/en/orders/table?q=a'
    );
  });

  it('does not touch hash, external and protocol-relative links', () => {
    expect(localizePath('#how', 'en')).toBe('#how');
    expect(localizePath('https://example.com/a', 'en')).toBe(
      'https://example.com/a'
    );
    expect(localizePath('//example.com', 'en')).toBe('//example.com');
  });
});

describe('getAlternatePath', () => {
  it('switches to the other language and keeps the query', () => {
    expect(getAlternatePath('/orders/table', '?q=a')).toEqual({
      locale: 'en',
      href: '/en/orders/table?q=a'
    });
    expect(getAlternatePath('/en/orders/table', '?q=a')).toEqual({
      locale: 'ru',
      href: '/orders/table?q=a'
    });
    expect(getAlternatePath('/en')).toEqual({ locale: 'ru', href: '/' });
  });
});
