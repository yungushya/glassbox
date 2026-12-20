import { beforeEach, describe, expect, it } from 'vitest';

import {
  getRouteKey,
  readScrollPosition,
  resetScrollMemory,
  saveScrollPosition
} from './scrollMemory';

describe('scrollMemory', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    resetScrollMemory();
  });

  it('builds a key from pathname and search without the hash', () => {
    expect(getRouteKey({ pathname: '/orders', search: '?page=2' })).toBe(
      '/orders?page=2'
    );
  });

  it('returns null for an unknown route', () => {
    expect(readScrollPosition('/nowhere')).toBeNull();
  });

  it('stores a rounded non-negative position per route', () => {
    saveScrollPosition('/orders', 1234.6);
    saveScrollPosition('/stack', -20);

    expect(readScrollPosition('/orders')).toBe(1235);
    expect(readScrollPosition('/stack')).toBe(0);
  });

  it('keeps the latest value for the same route', () => {
    saveScrollPosition('/orders', 100);
    saveScrollPosition('/orders', 900);

    expect(readScrollPosition('/orders')).toBe(900);
  });
});
