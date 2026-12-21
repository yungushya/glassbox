import { ECHO } from '@/constants/decor';

export interface IEchoGhost {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface IEchoPointer {
  vx: number;
  vy: number;
}

export const createEchoGhosts = (count: number): IEchoGhost[] =>
  Array.from({ length: count }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));

export const decayPointer = (pointer: IEchoPointer, dt: number) => {
  const keep = 1 - Math.min(1, ECHO.pointerDecay * dt);

  pointer.vx *= keep;
  pointer.vy *= keep;
};

export const stepEcho = (
  ghosts: IEchoGhost[],
  pointer: IEchoPointer,
  spread: number,
  dt: number
) => {
  const speed = Math.hypot(pointer.vx, pointer.vy);
  const amount = Math.min(speed / ECHO.maxSpeed, 1);
  const dirX = speed > 1 ? pointer.vx / speed : 0;
  const dirY = speed > 1 ? pointer.vy / speed : 0;
  let moving = false;

  ghosts.forEach((ghost, index) => {
    const depth = (index + 1) / ghosts.length;
    const stiffness = ECHO.stiffness * (1.15 - depth * 0.6);
    const damping = 2 * Math.sqrt(stiffness) * 0.55;
    const targetX = dirX * amount * spread * (index + 1);
    const targetY = dirY * amount * spread * (index + 1);

    ghost.vx += ((targetX - ghost.x) * stiffness - ghost.vx * damping) * dt;
    ghost.vy += ((targetY - ghost.y) * stiffness - ghost.vy * damping) * dt;
    ghost.x += ghost.vx * dt;
    ghost.y += ghost.vy * dt;

    if (
      Math.hypot(ghost.vx, ghost.vy) > ECHO.rest ||
      Math.hypot(ghost.x, ghost.y) > ECHO.restOffset
    ) {
      moving = true;
    }
  });

  return moving || speed > 1;
};

export const echoOpacity = (
  ghost: IEchoGhost,
  index: number,
  count: number,
  spread: number
) => {
  const reach = spread * (index + 1) * 0.4;
  const shown =
    reach > 0 ? Math.min(Math.hypot(ghost.x, ghost.y) / reach, 1) : 0;

  return shown * (1 - (index / count) * 0.6);
};
