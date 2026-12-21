import { describe, expect, it } from 'vitest';

import {
  createEchoGhosts,
  decayPointer,
  echoOpacity,
  stepEcho
} from '@/lib/echoTrail';

const run = (
  ghosts: ReturnType<typeof createEchoGhosts>,
  pointer: { vx: number; vy: number },
  seconds: number
) => {
  for (let t = 0; t < seconds; t += 1 / 60)
    stepEcho(ghosts, pointer, 20, 1 / 60);
};

describe('stepEcho', () => {
  it('stays at rest without pointer speed', () => {
    const ghosts = createEchoGhosts(4);

    expect(stepEcho(ghosts, { vx: 0, vy: 0 }, 20, 1 / 60)).toBe(false);
    expect(ghosts.every((g) => g.x === 0 && g.y === 0)).toBe(true);
  });

  it('pushes deeper ghosts further along the pointer direction', () => {
    const ghosts = createEchoGhosts(4);

    run(ghosts, { vx: 900, vy: 0 }, 0.6);

    expect(ghosts[0]?.x).toBeGreaterThan(0);
    expect(ghosts[3]?.x).toBeGreaterThan(ghosts[0]?.x ?? 0);
    expect(Math.abs(ghosts[0]?.y ?? 1)).toBeLessThan(0.01);
  });

  it('returns to rest after the pointer stops', () => {
    const ghosts = createEchoGhosts(4);
    const pointer = { vx: 900, vy: 400 };

    run(ghosts, pointer, 0.4);
    pointer.vx = 0;
    pointer.vy = 0;
    run(ghosts, pointer, 3);

    expect(stepEcho(ghosts, pointer, 20, 1 / 60)).toBe(false);
    expect(Math.abs(ghosts[3]?.x ?? 1)).toBeLessThan(0.3);
  });
});

describe('decayPointer', () => {
  it('lowers speed over time', () => {
    const pointer = { vx: 100, vy: -100 };

    decayPointer(pointer, 0.1);

    expect(pointer.vx).toBeLessThan(100);
    expect(pointer.vy).toBeGreaterThan(-100);
  });
});

describe('echoOpacity', () => {
  it('is zero at rest and fades with depth', () => {
    const near = { x: 50, y: 0, vx: 0, vy: 0 };

    expect(echoOpacity({ x: 0, y: 0, vx: 0, vy: 0 }, 0, 4, 20)).toBe(0);
    expect(echoOpacity(near, 0, 4, 20)).toBeGreaterThan(
      echoOpacity({ ...near, x: 200 }, 3, 4, 20)
    );
  });
});
