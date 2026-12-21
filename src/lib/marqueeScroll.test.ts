import { describe, expect, it } from 'vitest';

import { createMarquee, stepMarquee, wrapOffset } from '@/lib/marqueeScroll';

import { MARQUEE } from '@/constants/decor';

const WIDTH = 2000;
const DT = 1 / 60;

const run = (
  state: ReturnType<typeof createMarquee>,
  perFrame: number,
  frames: number,
  hold = false
) => {
  for (let i = 0; i < frames; i += 1)
    stepMarquee(state, perFrame, DT, WIDTH, hold);
};

describe('wrapOffset', () => {
  it('keeps positions inside the copy width', () => {
    expect(wrapOffset(2500, WIDTH)).toBe(500);
    expect(wrapOffset(-300, WIDTH)).toBe(1700);
    expect(wrapOffset(10, 0)).toBe(0);
  });
});

describe('stepMarquee', () => {
  it('moves at the base speed when the page is still', () => {
    const state = createMarquee();

    run(state, 0, 60);

    expect(state.pos).toBeCloseTo(WIDTH / MARQUEE.baseSeconds, 0);
    expect(state.skew).toBeCloseTo(0, 5);
  });

  it('speeds up while scrolling fast', () => {
    const still = createMarquee();
    const fast = createMarquee();

    run(still, 0, 30);
    run(fast, 40, 30);

    expect(fast.pos).toBeGreaterThan(still.pos * 3);
  });

  it('reverses after sustained scroll up and tilts the opposite way', () => {
    const state = createMarquee();

    run(state, -40, 60);

    expect(state.direction).toBeLessThan(0);
    expect(state.skew).toBeGreaterThan(0);
  });

  it('keeps the tilt inside the limit', () => {
    const state = createMarquee();

    run(state, 500, 120);

    expect(Math.abs(state.skew)).toBeLessThanOrEqual(MARQUEE.maxSkew);
  });

  it('settles back to normal speed after scrolling stops', () => {
    const state = createMarquee();

    run(state, -40, 30);
    run(state, 0, 300);

    expect(state.direction).toBeCloseTo(1, 1);
    expect(Math.abs(state.skew)).toBeLessThan(0.05);
  });

  it('stops while held and resumes after', () => {
    const state = createMarquee();

    run(state, 0, 60, true);

    const held = state.pos;

    run(state, 0, 10, true);

    expect(state.pos).toBeCloseTo(held, 1);

    run(state, 0, 60);

    expect(state.pos).not.toBeCloseTo(held, 0);
  });
});
