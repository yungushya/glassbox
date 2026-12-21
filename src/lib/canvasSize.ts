export interface ICanvasSize {
  width: number;
  height: number;
  dpr: number;
}

export const MAX_DPR = 2;

export const measureCanvas = (
  layoutWidth: number,
  layoutHeight: number,
  devicePixelRatio: number
): ICanvasSize => ({
  width: Math.max(1, Math.round(layoutWidth)),
  height: Math.max(1, Math.round(layoutHeight)),
  dpr: Math.min(devicePixelRatio || 1, MAX_DPR)
});

export const backingSize = ({ width, height, dpr }: ICanvasSize) => ({
  width: Math.round(width * dpr),
  height: Math.round(height * dpr)
});
