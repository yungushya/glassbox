interface ICardMaxHeightInput {
  count: number;
  top: number;
  bottom: number;
  gap: number;
}

export function getCardMaxHeight({
  count,
  top,
  bottom,
  gap
}: ICardMaxHeightInput): number | undefined {
  if (count <= 0) return undefined;

  const available = bottom - top - gap * (count - 1);

  if (available <= 0) return undefined;

  return Math.floor(available / count);
}
