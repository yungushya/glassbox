import { describe, expect, it } from 'vitest';

import { fitCardsToViewport } from './fitCardsToViewport';

const options = {
  scrollY: 0,
  viewport: 600,
  margin: 16,
  minTop: 0,
  attach: 20
};

const card = {
  id: 'a',
  top: 104,
  height: 515,
  blockTop: 100,
  blockBottom: 900
};

describe('fitCardsToViewport', () => {
  it('pulls a card that sticks out of the bottom back into the window', () => {
    expect(fitCardsToViewport([card], options)).toEqual({ a: -35 });
  });

  it('never pushes a card below the content bottom', () => {
    expect(
      fitCardsToViewport(
        [{ ...card, top: 300, height: 400, blockBottom: 1000 }],
        { ...options, scrollY: 2000, maxBottom: 800 }
      )
    ).toEqual({ a: 100 });
  });

  it('keeps a card that already fits', () => {
    expect(
      fitCardsToViewport([{ ...card, top: 40, height: 300 }], options)
    ).toEqual({ a: 0 });
  });

  it('follows the scroll while the block is in the window', () => {
    expect(fitCardsToViewport([card], { ...options, scrollY: 300 })).toEqual({
      a: 212
    });
  });

  it('stays attached to the block bottom', () => {
    expect(fitCardsToViewport([card], { ...options, scrollY: 1500 })).toEqual({
      a: 776
    });
  });

  it('keeps a distant card overlapping the top of its block', () => {
    expect(
      fitCardsToViewport(
        [{ ...card, top: 3000, blockTop: 3000, blockBottom: 3600 }],
        options
      )
    ).toEqual({ a: -495 });
  });

  it('keeps two cards apart', () => {
    const shifts = fitCardsToViewport(
      [
        {
          ...card,
          id: 'a',
          top: 40,
          height: 200,
          blockTop: 40,
          blockBottom: 400
        },
        {
          ...card,
          id: 'b',
          top: 260,
          height: 200,
          blockTop: 260,
          blockBottom: 800
        }
      ],
      { ...options, scrollY: 200, gap: 16 }
    );

    expect(shifts).toEqual({ a: 176, b: 172 });
  });
});
