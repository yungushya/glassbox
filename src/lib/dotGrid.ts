export interface IDotGrid {
  cols: number;
  rows: number;
  gap: number;
  padX: number;
  padY: number;
  ox: Float32Array;
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
}

export interface IDotPointer {
  x: number;
  y: number;
  on: boolean;
}

export interface IDotPhysics {
  force: number;
  reach: number;
  spring: number;
  damping: number;
  push: number;
}

const MAX_STEP = 1 / 30;
const REST_ENERGY = 0.5;

export const createDotGrid = (
  width: number,
  height: number,
  gap: number
): IDotGrid => {
  const cols = Math.max(2, Math.floor(width / gap));
  const rows = Math.max(2, Math.floor(height / gap));
  const total = cols * rows;

  return {
    cols,
    rows,
    gap,
    padX: (width - (cols - 1) * gap) / 2,
    padY: (height - (rows - 1) * gap) / 2,
    ox: new Float32Array(total),
    oy: new Float32Array(total),
    vx: new Float32Array(total),
    vy: new Float32Array(total)
  };
};

export const stepDotGrid = (
  grid: IDotGrid,
  pointer: IDotPointer,
  physics: IDotPhysics,
  dt: number
) => {
  const { cols, rows, gap, padX, padY, ox, oy, vx, vy } = grid;
  const { force, reach, spring, damping, push } = physics;
  const step = Math.min(dt, MAX_STEP);
  let energy = 0;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const i = row * cols + col;
      const bx = padX + col * gap;
      const by = padY + row * gap;
      const px = ox[i] ?? 0;
      const py = oy[i] ?? 0;
      let ax = -spring * px;
      let ay = -spring * py;

      if (pointer.on) {
        const dx = bx + px - pointer.x;
        const dy = by + py - pointer.y;
        const d2 = dx * dx + dy * dy;

        if (d2 < reach * reach && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const impulse = (1 - d / reach) * push * force;

          ax += (dx / d) * impulse;
          ay += (dy / d) * impulse;
        }
      }

      const nvx = ((vx[i] ?? 0) + ax * step) * (1 - damping * step);
      const nvy = ((vy[i] ?? 0) + ay * step) * (1 - damping * step);

      vx[i] = nvx;
      vy[i] = nvy;
      ox[i] = px + nvx * step;
      oy[i] = py + nvy * step;
      energy += Math.abs(nvx) + Math.abs(nvy) + Math.abs(px) + Math.abs(py);
    }
  }

  return energy > REST_ENERGY;
};
