import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerLenis, scrollToTarget, scrollToTop } from '@/lib/smoothScroll';

const mountHeader = (height: number) => {
  const header = document.createElement('header');

  header.setAttribute('data-site-header', '');
  Object.defineProperty(header, 'offsetHeight', { value: height });
  document.body.append(header);
};

afterEach(() => {
  document.body.innerHTML = '';
  registerLenis(null);
});

describe('scrollToTarget', () => {
  it('scrolls through lenis with the header offset', () => {
    const scrollTo = vi.fn();
    const target = document.createElement('section');

    mountHeader(56);
    registerLenis({ scrollTo } as never);
    scrollToTarget(target);

    expect(scrollTo).toHaveBeenCalledWith(target, { offset: -56 });
  });
});

describe('scrollToTop', () => {
  it('jumps to the top through lenis without animation', () => {
    const scrollTo = vi.fn();

    registerLenis({ scrollTo } as never);
    scrollToTop();

    expect(scrollTo).toHaveBeenCalledWith(0, { immediate: true, force: true });
  });

  it('does nothing when lenis is not running', () => {
    expect(() => scrollToTop()).not.toThrow();
  });
});
