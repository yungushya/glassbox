import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useGlassStore } from '../store/glassStore';
import { useGlassRoot } from './useGlassRoot';

const pressEscape = (cancel = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true
  });

  if (cancel) event.preventDefault();

  document.dispatchEvent(event);
};

describe('useGlassRoot', () => {
  beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    useGlassStore.getState().deactivate();
    delete document.documentElement.dataset.glass;
  });

  it('sets and removes data-glass with the mode', () => {
    renderHook(() => useGlassRoot());

    expect(document.documentElement.dataset.glass).toBeUndefined();

    useGlassStore.getState().activate();

    return Promise.resolve().then(() => {
      expect(document.documentElement.dataset.glass).toBe('on');
    });
  });

  it('removes the attribute after deactivation', async () => {
    renderHook(() => useGlassRoot());
    useGlassStore.getState().activate();
    await Promise.resolve();
    useGlassStore.getState().deactivate();
    await Promise.resolve();

    expect(document.documentElement.dataset.glass).toBeUndefined();
  });

  it('makes content outside annotated blocks inert and restores it', async () => {
    document.body.innerHTML =
      '<main><p id="loose">a</p><section data-xray-id="x">b</section></main>';
    renderHook(() => useGlassRoot());
    useGlassStore.getState().activate();
    await Promise.resolve();

    expect(document.getElementById('loose')?.hasAttribute('inert')).toBe(true);
    expect(document.documentElement.dataset.glassCards).toBe('');

    useGlassStore.getState().deactivate();
    await Promise.resolve();

    expect(document.getElementById('loose')?.hasAttribute('inert')).toBe(false);
    document.body.innerHTML = '';
  });

  it('Escape deactivates', async () => {
    renderHook(() => useGlassRoot());
    useGlassStore.getState().activate();
    await Promise.resolve();
    pressEscape();

    expect(useGlassStore.getState().isActive).toBe(false);
  });

  it('prevented Escape keeps the mode', async () => {
    renderHook(() => useGlassRoot());
    useGlassStore.getState().activate();
    await Promise.resolve();
    pressEscape(true);

    expect(useGlassStore.getState().isActive).toBe(true);
  });
});
