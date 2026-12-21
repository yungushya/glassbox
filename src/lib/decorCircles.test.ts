import { describe, expect, it } from 'vitest';

import {
  circleCenter,
  easePull,
  type ICircleMotion,
  type ICircleSpec,
  pullTarget
} from './decorCircles';

const spec: ICircleSpec = {
  x: 0.5,
  y: 0.5,
  size: 0.2,
  orbitX: 0.05,
  orbitY: 0.04,
  period: 20,
  phase: 0,
  pull: 1
};
const motion: ICircleMotion = { rate: 2, reach: 1, maxPull: 0.05 };

describe('circleCenter', () => {
  it('stays within the orbit around its base point', () => {
    for (let t = 0; t < 60; t += 1.5) {
      const c = circleCenter(spec, t, 1000, 600);

      expect(Math.abs(c.x - 500)).toBeLessThanOrEqual(
        0.05 * 1000 * 1.35 + 0.01
      );
      expect(Math.abs(c.y - 300)).toBeLessThanOrEqual(
        0.04 * 1000 * 1.35 + 0.01
      );
    }
  });

  it('repeats after one period', () => {
    const a = circleCenter(spec, 3, 1000, 600);
    const b = circleCenter(spec, 23, 1000, 600);

    expect(b.x).toBeCloseTo(a.x, 6);
    expect(b.y).toBeCloseTo(a.y, 6);
  });
});

describe('pullTarget', () => {
  it('is zero without a pointer', () => {
    expect(
      pullTarget(
        spec,
        { x: 0, y: 0 },
        { x: 10, y: 10, on: false },
        motion,
        1000,
        600
      )
    ).toEqual({ x: 0, y: 0 });
  });

  it('points at the pointer and never overshoots it', () => {
    const pull = pullTarget(
      spec,
      { x: 100, y: 100 },
      { x: 130, y: 100, on: true },
      motion,
      1000,
      600
    );

    expect(pull.x).toBeGreaterThan(0);
    expect(pull.x).toBeLessThanOrEqual(30);
    expect(pull.y).toBeCloseTo(0, 6);
  });

  it('caps the pull and fades with distance', () => {
    const near = pullTarget(
      spec,
      { x: 0, y: 0 },
      { x: 400, y: 0, on: true },
      motion,
      1000,
      600
    );
    const far = pullTarget(
      spec,
      { x: 0, y: 0 },
      { x: 950, y: 0, on: true },
      motion,
      1000,
      600
    );

    expect(near.x).toBeLessThanOrEqual(0.05 * 1000);
    expect(far.x).toBeLessThan(near.x);
  });
});

describe('easePull', () => {
  it('moves toward the target without passing it', () => {
    const current = { x: 0, y: 0 };

    for (let i = 0; i < 400; i += 1)
      easePull(current, { x: 10, y: -4 }, 3, 0.016);

    expect(current.x).toBeGreaterThan(9.9);
    expect(current.x).toBeLessThanOrEqual(10);
    expect(current.y).toBeLessThan(-3.9);
  });
});
