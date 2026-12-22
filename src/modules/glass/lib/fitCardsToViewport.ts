interface IFitCard {
  id: string;
  top: number;
  height: number;
  blockTop: number;
  blockBottom: number;
}

interface IFitOptions {
  scrollY: number;
  viewport: number;
  margin: number;
  minTop: number;
  attach: number;
  gap?: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function fitCardsToViewport(
  cards: IFitCard[],
  { scrollY, viewport, margin, minTop, attach, gap = margin }: IFitOptions
): Record<string, number> {
  const shifts: Record<string, number> = {};
  const viewTop = scrollY + minTop + margin;
  const viewBottom = scrollY + viewport - margin;
  let prevBottom = Number.NEGATIVE_INFINITY;

  const sorted = [...cards].sort((a, b) => a.top - b.top);

  for (const card of sorted) {
    const rangeMin = Math.min(card.top, card.blockTop + attach - card.height);
    const rangeMax = Math.max(card.top, card.blockBottom - attach);
    const inView = clamp(card.top, viewTop, viewBottom - card.height);
    const fitted = clamp(inView, rangeMin, rangeMax);
    const top = Math.max(fitted, Math.min(prevBottom + gap, rangeMax));

    shifts[card.id] = Math.round(top - card.top);
    prevBottom = top + card.height;
  }

  return shifts;
}
