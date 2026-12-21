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

export interface IKeepOutRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const keepOutCircle = (
  center: ICirclePull,
  radius: number,
  rect: IKeepOutRect,
  gap: number
): ICirclePull => {
  const left = rect.left - gap;
  const top = rect.top - gap;
  const right = rect.right + gap;
  const bottom = rect.bottom + gap;
  const nearX = Math.min(right, Math.max(left, center.x));
  const nearY = Math.min(bottom, Math.max(top, center.y));
  const dx = center.x - nearX;
  const dy = center.y - nearY;
  const distance = Math.hypot(dx, dy);

  if (distance >= radius) return center;

  if (distance > 0) {
    const scale = radius / distance;

    return { x: nearX + dx * scale, y: nearY + dy * scale };
  }

  const exits = [
    { x: left - radius, y: center.y, cost: center.x - left },
    { x: right + radius, y: center.y, cost: right - center.x },
    { x: center.x, y: top - radius, cost: center.y - top },
    { x: center.x, y: bottom + radius, cost: bottom - center.y }
  ];
  const best = exits.reduce((a, b) => (b.cost < a.cost ? b : a));

  return { x: best.x, y: best.y };
};

export interface ICirclePulse {
  peak: number;
  duration: number;
}

const PULSE_DECAY = 2;
const PULSE_NORM =
  Math.sin(Math.atan(Math.PI / PULSE_DECAY)) *
  Math.exp(-(PULSE_DECAY * Math.atan(Math.PI / PULSE_DECAY)) / Math.PI);

export const pulseScale = (age: number, pulse: ICirclePulse) => {
  if (age < 0 || age >= pulse.duration) return 1;

  const phase = age / pulse.duration;

  return (
    1 +
    (pulse.peak * Math.sin(Math.PI * phase) * Math.exp(-PULSE_DECAY * phase)) /
      PULSE_NORM
  );
};

export const nearestCircles = (
  point: ICirclePull,
  circles: { x: number; y: number; radius: number }[],
  count: number
) =>
  circles
    .map((circle, index) => ({
      index,
      edge: Math.hypot(point.x - circle.x, point.y - circle.y) - circle.radius
    }))
    .sort((a, b) => a.edge - b.edge)
    .slice(0, count)
    .map((entry) => entry.index);

export const ringState = (age: number, duration: number) => {
  if (age < 0 || age >= duration) return { scale: 0, opacity: 0 };

  const phase = age / duration;
  const eased = 1 - (1 - phase) * (1 - phase);

  return { scale: eased, opacity: 1 - phase };
};
