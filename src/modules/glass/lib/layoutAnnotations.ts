import type {
  ILayoutItem,
  ILayoutOptions,
  ILayoutResult,
  ISpan
} from '@/modules/glass/types/glass.types';

const DEFAULT_ATTACH_OFFSET = 20;

const clearObstacles = (
  top: number,
  height: number,
  spans: ISpan[],
  gap: number
): number => {
  let y = top;

  for (let pass = 0; pass <= spans.length; pass += 1) {
    const hit = spans.find((span) => span.top < y + height && span.bottom > y);

    if (!hit) return y;

    y = hit.bottom + gap;
  }

  return y;
};

export function layoutAnnotations(
  items: ILayoutItem[],
  options: ILayoutOptions
): ILayoutResult[] {
  const { gap, minTop, maxBottom } = options;
  const obstacles = options.obstacles ?? [];
  const attachOffset = options.attachOffset ?? DEFAULT_ATTACH_OFFSET;
  const sorted = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => a.item.blockTop - b.item.blockTop || a.index - b.index)
    .map(({ item }) => item);

  const tops: number[] = [];
  let prevBottom = Number.NEGATIVE_INFINITY;

  for (const item of sorted) {
    const base = Math.max(item.blockTop, prevBottom + gap, minTop ?? -Infinity);
    const cleared = clearObstacles(base, item.height, obstacles, gap);
    const top =
      maxBottom !== undefined && cleared + item.height > maxBottom
        ? base
        : cleared;

    tops.push(top);
    prevBottom = top + item.height;
  }

  if (maxBottom !== undefined) {
    let limit = maxBottom;

    for (let i = sorted.length - 1; i >= 0; i -= 1) {
      const item = sorted[i];
      const top = tops[i];

      if (!item || top === undefined) continue;

      const shifted = Math.min(top, limit - item.height);

      tops[i] = shifted;
      limit = shifted - gap;
    }

    prevBottom = Number.NEGATIVE_INFINITY;

    sorted.forEach((item, i) => {
      const top = Math.max(
        tops[i] ?? 0,
        prevBottom + gap,
        minTop ?? Number.NEGATIVE_INFINITY
      );

      tops[i] = top;
      prevBottom = top + item.height;
    });
  }

  return sorted.map((item, i) => {
    const top = tops[i] ?? item.blockTop;

    return {
      id: item.id,
      top,
      cardAnchorY: top + Math.min(attachOffset, item.height / 2),
      blockAnchorY: item.blockTop + Math.min(attachOffset, item.blockHeight / 2)
    };
  });
}
