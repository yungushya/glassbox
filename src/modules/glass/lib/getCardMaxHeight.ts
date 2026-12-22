interface ICardMaxHeightInput {
  count: number;
  top: number;
  bottom: number;
  gap: number;
  viewport?: number;
}

export function getCardMaxHeight({
  count,
  top,
  bottom,
  gap,
  viewport
}: ICardMaxHeightInput): number | undefined {
  if (count <= 0) return undefined;

  const available = bottom - top - gap * (count - 1);

  if (available <= 0) return undefined;

  const share = Math.floor(available / count);

  if (viewport === undefined || viewport <= 0) return share;

  return Math.min(share, Math.floor(viewport));
}
