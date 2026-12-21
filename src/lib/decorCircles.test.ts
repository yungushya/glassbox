import { describe, expect, it } from 'vitest';

import {
  circleCenter,
  easePull,
  type ICircleMotion,
  type ICircleSpec,
  keepOutCircle,
  nearestCircles,
  pullTarget,
  pulseScale,
  ringState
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

describe('keepOutCircle', () => {
  const rect = { left: 100, top: 100, right: 300, bottom: 200 };

  it('leaves a clear circle alone', () => {
    const center = { x: 500, y: 150 };

    expect(keepOutCircle(center, 50, rect, 10)).toEqual(center);
  });

  it('pushes an overlapping circle out of the padded rect', () => {
    const out = keepOutCircle({ x: 330, y: 150 }, 50, rect, 10);

    expect(out.x).toBeCloseTo(360);
    expect(out.y).toBeCloseTo(150);
  });

  it('slides around a corner at full radius', () => {
    const out = keepOutCircle({ x: 320, y: 220 }, 60, rect, 0);

    expect(Math.hypot(out.x - 300, out.y - 200)).toBeCloseTo(60);
  });

  it('exits through the nearest edge from inside', () => {
    const out = keepOutCircle({ x: 280, y: 150 }, 40, rect, 0);

    expect(out).toEqual({ x: 340, y: 150 });
  });
});

describe('pulseScale', () => {
  const pulse = { peak: 0.07, duration: 0.5 };

  it('peaks at the configured growth and settles to 1', () => {
    let top = 1;

    for (let t = 0; t < 0.5; t += 0.005)
      top = Math.max(top, pulseScale(t, pulse));

    expect(top).toBeCloseTo(1.07, 2);
    expect(pulseScale(0, pulse)).toBeCloseTo(1);
    expect(pulseScale(0.5, pulse)).toBe(1);
    expect(pulseScale(2, pulse)).toBe(1);
  });
});

describe('nearestCircles', () => {
  it('returns the closest edges first', () => {
    const circles = [
      { x: 0, y: 0, radius: 10 },
      { x: 100, y: 0, radius: 80 },
      { x: 300, y: 0, radius: 10 }
    ];

    expect(nearestCircles({ x: 120, y: 0 }, circles, 2)).toEqual([1, 0]);
  });
});

describe('ringState', () => {
  it('grows while fading out', () => {
    const a = ringState(0.1, 1);
    const b = ringState(0.6, 1);

    expect(b.scale).toBeGreaterThan(a.scale);
    expect(b.opacity).toBeLessThan(a.opacity);
    expect(ringState(1, 1).opacity).toBe(0);
  });
});
