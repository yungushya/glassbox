import { describe, expect, it } from 'vitest';

import {
  createRunaway,
  type IRunawayConfig,
  type IRunawayFrame,
  isTired,
  stepRunaway
} from './runaway';

const CONFIG: IRunawayConfig = {
  reach: 170,
  spring: 30,
  push: 9000,
  damping: 7,
  maxFlees: 2
};

const FRAME: IRunawayFrame = {
  homeX: 300,
  homeY: 300,
  halfW: 60,
  halfH: 28,
  minX: 0,
  maxX: 1000,
  minY: 0,
  maxY: 700
};

const run = (
  state: ReturnType<typeof createRunaway>,
  pointer: { x: number; y: number; on: boolean },
  frames: number,
  allowed = true
) => {
  for (let i = 0; i < frames; i += 1) {
    stepRunaway(state, pointer, FRAME, CONFIG, 0.016, allowed);
  }
};

describe('stepRunaway', () => {
  it('moves away from a close pointer', () => {
    const state = createRunaway();

    run(state, { x: 250, y: 300, on: true }, 20);

    expect(state.x).toBeGreaterThan(20);
  });

  it('ignores a far pointer', () => {
    const state = createRunaway();

    run(state, { x: 900, y: 600, on: true }, 20);

    expect(state.x).toBe(0);
    expect(state.y).toBe(0);
  });

  it('does not move when the effect is not allowed', () => {
    const state = createRunaway();

    run(state, { x: 250, y: 300, on: true }, 20, false);

    expect(state.x).toBe(0);
  });

  it('returns home after the pointer leaves', () => {
    const state = createRunaway();

    run(state, { x: 250, y: 300, on: true }, 20);
    run(state, { x: 0, y: 0, on: false }, 400);

    expect(Math.abs(state.x)).toBeLessThan(0.3);
  });

  it('stays inside the frame', () => {
    const state = createRunaway();

    run(state, { x: 280, y: 300, on: true }, 200);

    expect(state.x + FRAME.homeX + FRAME.halfW).toBeLessThanOrEqual(FRAME.maxX);
  });

  it('stops running away after the allowed number of escapes', () => {
    const state = createRunaway();
    const near = { x: 260, y: 300, on: true };
    const far = { x: 900, y: 650, on: true };

    for (let i = 0; i < 4; i += 1) {
      run(state, near, 5);
      run(state, far, 5);
    }

    expect(isTired(state, CONFIG)).toBe(true);

    run(state, { x: 0, y: 0, on: false }, 300);
    run(state, { x: state.x + FRAME.homeX - 40, y: 300, on: true }, 60);

    expect(Math.abs(state.x)).toBeLessThan(1);
  });
});
