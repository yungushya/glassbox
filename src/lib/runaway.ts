export interface IRunawayState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fleeing: boolean;
  flees: number;
}

export interface IRunawayPointer {
  x: number;
  y: number;
  on: boolean;
}

export interface IRunawayFrame {
  homeX: number;
  homeY: number;
  halfW: number;
  halfH: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface IRunawayConfig {
  reach: number;
  spring: number;
  push: number;
  damping: number;
  maxFlees: number;
}

const MAX_STEP = 0.04;
const FLEE_RELEASE = 1.25;
const REST_SPEED = 1;
const REST_OFFSET = 0.3;
const EDGE_GAP = 8;

export const createRunaway = (): IRunawayState => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  fleeing: false,
  flees: 0
});

export const isTired = (state: IRunawayState, config: IRunawayConfig) =>
  state.flees > config.maxFlees;

export const stepRunaway = (
  state: IRunawayState,
  pointer: IRunawayPointer,
  frame: IRunawayFrame,
  config: IRunawayConfig,
  dt: number,
  allowed: boolean
) => {
  const step = Math.min(dt, MAX_STEP);
  let ax = -state.x * config.spring;
  let ay = -state.y * config.spring;

  if (pointer.on && allowed) {
    const dx = frame.homeX + state.x - pointer.x;
    const dy = frame.homeY + state.y - pointer.y;
    const distance = Math.hypot(dx, dy);

    if (distance < config.reach && !state.fleeing) {
      state.fleeing = true;
      state.flees += 1;
    }

    if (distance >= config.reach * FLEE_RELEASE) state.fleeing = false;

    if (!isTired(state, config) && distance < config.reach && distance > 0.5) {
      const impulse = (1 - distance / config.reach) * config.push;

      ax += (dx / distance) * impulse;
      ay += (dy / distance) * impulse;
    }
  } else {
    state.fleeing = false;
  }

  state.vx = (state.vx + ax * step) * (1 - config.damping * step);
  state.vy = (state.vy + ay * step) * (1 - config.damping * step);
  state.x += state.vx * step;
  state.y += state.vy * step;

  state.x = Math.min(
    frame.maxX - frame.homeX - frame.halfW - EDGE_GAP,
    Math.max(frame.minX - frame.homeX + frame.halfW + EDGE_GAP, state.x)
  );
  state.y = Math.min(
    frame.maxY - frame.homeY - frame.halfH - EDGE_GAP,
    Math.max(frame.minY - frame.homeY + frame.halfH + EDGE_GAP, state.y)
  );

  const speed = Math.hypot(state.vx, state.vy);

  return (
    speed > REST_SPEED ||
    Math.abs(state.x) > REST_OFFSET ||
    Math.abs(state.y) > REST_OFFSET
  );
};
