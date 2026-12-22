const HEADROOM = 1.4;
const MAX_INTERVALS = 5;
const NICE_STEPS = [1, 2, 2.5, 5, 10] as const;

export interface IAxisScale {
  max: number;
  ticks: number[];
}

export const getAxisScale = (maxValue: number): IAxisScale => {
  if (!Number.isFinite(maxValue) || maxValue <= 0)
    return { max: 1, ticks: [0, 1] };

  const raw = maxValue * HEADROOM;
  const target = raw / MAX_INTERVALS;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const step =
    NICE_STEPS.map((nice) => nice * magnitude).find((item) => item >= target) ??
    10 * magnitude;
  const count = Math.ceil(raw / step);
  const ticks = Array.from(
    { length: count + 1 },
    (_, index) => Math.round(index * step * 1000) / 1000
  );

  return { max: ticks[count] ?? step, ticks };
};
