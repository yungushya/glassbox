export interface ICirclePull {
  x: number;
  y: number;
}

export interface ICircleSpec {
  x: number;
  y: number;
  size: number;
  orbitX: number;
  orbitY: number;
  period: number;
  phase: number;
  pull: number;
}

export interface ICircleMotion {
  rate: number;
  reach: number;
  maxPull: number;
}

export interface ICirclePointer {
  x: number;
  y: number;
  on: boolean;
}

const FULL_TURN = Math.PI * 2;
const SECOND_HARMONIC = 2;
const WOBBLE = 0.35;

export const circleCenter = (
  spec: ICircleSpec,
  time: number,
  width: number,
  height: number
) => {
  const unit = Math.max(width, height);
  const angle = (time / spec.period) * FULL_TURN + spec.phase;

  return {
    x:
      spec.x * width +
      spec.orbitX *
        unit *
        (Math.cos(angle) + WOBBLE * Math.sin(angle * SECOND_HARMONIC)),
    y:
      spec.y * height +
      spec.orbitY *
        unit *
        (Math.sin(angle) + WOBBLE * Math.cos(angle * SECOND_HARMONIC))
  };
};

export const pullTarget = (
  spec: ICircleSpec,
  center: ICirclePull,
  pointer: ICirclePointer,
  motion: ICircleMotion,
  width: number,
  height: number
): ICirclePull => {
  if (!pointer.on) return { x: 0, y: 0 };

  const unit = Math.max(width, height);
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 1) return { x: 0, y: 0 };

  const range = motion.reach * unit;
  const falloff = Math.max(0, 1 - distance / range);
  const strength = Math.min(
    motion.maxPull * unit * spec.pull * falloff,
    distance
  );

  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
};

export const easePull = (
  current: ICirclePull,
  target: ICirclePull,
  rate: number,
  dt: number
) => {
  const mix = 1 - Math.exp(-rate * dt);

  current.x += (target.x - current.x) * mix;
  current.y += (target.y - current.y) * mix;
};
