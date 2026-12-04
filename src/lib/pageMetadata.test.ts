import { describe, expect, it } from 'vitest';

import { buildAlternates, buildPageMetadata } from './pageMetadata';

describe('buildAlternates', () => {
  it('links both languages and the default one', () => {
    expect(buildAlternates('en', '/orders')).toEqual({
      canonical: '/en/orders',
      languages: {
        ru: '/orders',
        en: '/en/orders',
        'x-default': '/orders'
      }
    });
  });

  it('uses the unprefixed canonical for russian', () => {
    expect(buildAlternates('ru', '/').canonical).toBe('/');
    expect(buildAlternates('ru', '/').languages.en).toBe('/en');
  });
});

describe('buildPageMetadata', () => {
  it('omits missing title and description', () => {
    expect(Object.keys(buildPageMetadata({ locale: 'ru', path: '/' }))).toEqual(
      ['alternates']
    );
  });

  it('passes title and description through', () => {
    expect(
      buildPageMetadata({
        locale: 'en',
        path: '/stack',
        title: 'Stack',
        description: 'Tools'
      })
    ).toMatchObject({ title: 'Stack', description: 'Tools' });
  });
});
