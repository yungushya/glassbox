import { beforeEach, describe, expect, it } from 'vitest';

import {
  applyGlassInert,
  clearGlassInert,
  INERT_ATTRIBUTE
} from './glassInert';

const build = () => {
  document.body.innerHTML = `
    <header data-site-header><button id="theme">t</button></header>
    <main id="main">
      <section id="blockA" data-xray-id="a"><button id="inside">x</button></section>
      <div id="wrapper">
        <p id="loose">loose text</p>
        <section id="blockB" data-xray-id="b">b</section>
        <div id="deep"><span>text</span></div>
      </div>
      <p id="outside">outside</p>
    </main>
    <footer id="footer">footer</footer>
    <aside data-glass-layer><button id="card">c</button></aside>
    <div id="portal"><div role="dialog">sheet</div></div>
  `;
};

const isInert = (id: string) =>
  document.getElementById(id)?.hasAttribute('inert') ?? false;

describe('applyGlassInert', () => {
  beforeEach(build);

  it('makes everything except annotated blocks, header, layer and dialogs inert', () => {
    applyGlassInert(document.body);

    expect(isInert('loose')).toBe(true);
    expect(isInert('deep')).toBe(true);
    expect(isInert('outside')).toBe(true);
    expect(isInert('footer')).toBe(true);
  });

  it('keeps annotated blocks and their ancestors interactive', () => {
    applyGlassInert(document.body);

    expect(isInert('blockA')).toBe(false);
    expect(isInert('inside')).toBe(false);
    expect(isInert('blockB')).toBe(false);
    expect(isInert('wrapper')).toBe(false);
    expect(isInert('main')).toBe(false);
  });

  it('keeps the header, the glass layer and dialogs interactive', () => {
    applyGlassInert(document.body);

    expect(
      document.querySelector('[data-site-header]')?.hasAttribute('inert')
    ).toBe(false);
    expect(
      document.querySelector('[data-glass-layer]')?.hasAttribute('inert')
    ).toBe(false);
    expect(isInert('portal')).toBe(false);
  });

  it('is idempotent and restores everything on clear', () => {
    applyGlassInert(document.body);
    applyGlassInert(document.body);
    clearGlassInert(document.body);

    expect(document.querySelectorAll('[inert]')).toHaveLength(0);
    expect(document.querySelectorAll(`[${INERT_ATTRIBUTE}]`)).toHaveLength(0);
  });

  it('does not remove an inert attribute it did not set', () => {
    document.getElementById('outside')?.setAttribute('inert', '');
    applyGlassInert(document.body);
    clearGlassInert(document.body);

    expect(isInert('outside')).toBe(true);
  });
});
