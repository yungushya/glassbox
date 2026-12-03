import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerLenis, scrollToTarget } from '@/lib/smoothScroll';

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
