import { afterEach, describe, expect, it } from 'vitest';

import { getActiveLine, getHeaderHeight } from '@/lib/header';

const mountHeader = (height: number) => {
  const header = document.createElement('header');

  header.setAttribute('data-site-header', '');
  Object.defineProperty(header, 'offsetHeight', { value: height });
  document.body.append(header);
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('getActiveLine', () => {
  it('starts counting the third from the bottom of the header', () => {
    expect(getActiveLine(56, 856)).toBe(56 + 264);
  });

  it('equals a plain third without a header', () => {
    expect(getActiveLine(0, 900)).toBe(297);
  });
});

describe('getHeaderHeight', () => {
  it('is zero without a header', () => {
    expect(getHeaderHeight()).toBe(0);
  });

  it('reads the header height', () => {
    mountHeader(56);

    expect(getHeaderHeight()).toBe(56);
  });
});
