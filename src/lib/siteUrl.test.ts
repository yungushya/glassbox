import { describe, expect, it } from 'vitest';

import { resolveSiteUrl } from '@/lib/siteUrl';

import { DEFAULT_SITE_URL } from '@/constants/site';

describe('resolveSiteUrl', () => {
  it('falls back to the local address when the value is missing', () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('')).toBe(DEFAULT_SITE_URL);
  });

  it('keeps only the origin and drops the path and trailing slash', () => {
    expect(resolveSiteUrl('https://glassbox.example/')).toBe(
      'https://glassbox.example'
    );
    expect(resolveSiteUrl('https://glassbox.example/some/path?x=1')).toBe(
      'https://glassbox.example'
    );
  });

  it('falls back for values that are not valid urls', () => {
    expect(resolveSiteUrl('glassbox.example')).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('not a url')).toBe(DEFAULT_SITE_URL);
  });

  it('falls back for protocols other than http and https', () => {
    expect(resolveSiteUrl('javascript:alert(1)')).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('ftp://glassbox.example')).toBe(DEFAULT_SITE_URL);
  });
});
