import { MARQUEE } from '@/constants/decor';

export interface IMarqueeState {
  pos: number;
  velocity: number;
  direction: number;
  skew: number;
  run: number;
}

export const createMarquee = (): IMarqueeState => ({
  pos: 0,
  velocity: 0,
  direction: 1,
  skew: 0,
  run: 1
});

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const wrapOffset = (pos: number, width: number) =>
  width > 0 ? ((pos % width) + width) % width : 0;

export const stepMarquee = (
  state: IMarqueeState,
  scrollDelta: number,
  dt: number,
  width: number,
  hold: boolean
) => {
  const raw = clamp(
    scrollDelta / dt,
    -MARQUEE.maxVelocity,
    MARQUEE.maxVelocity
  );
  const target = state.velocity < -MARQUEE.reverseAt ? -1 : 1;

  state.velocity +=
    (raw - state.velocity) * Math.min(1, dt * MARQUEE.velocityEase);
  state.direction +=
    (target - state.direction) * Math.min(1, dt * MARQUEE.directionEase);
  state.run +=
    ((hold ? 0 : 1) - state.run) * Math.min(1, dt * MARQUEE.holdEase);

  const base = width / MARQUEE.baseSeconds;
  const boost = Math.abs(state.velocity) * MARQUEE.gain;
  const skewTarget = clamp(
    -state.velocity * MARQUEE.skewGain,
    -MARQUEE.maxSkew,
    MARQUEE.maxSkew
  );

  state.skew += (skewTarget - state.skew) * Math.min(1, dt * MARQUEE.skewEase);
  state.pos = wrapOffset(
    state.pos + (base + boost) * state.direction * state.run * dt,
    width
  );
};
