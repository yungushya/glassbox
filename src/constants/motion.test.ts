import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { DURATION_MS, EASE, REVEAL_SHIFT_PX } from '@/constants/motion';

const css = readFileSync('src/styles/globals.css', 'utf8');

describe('motion tokens', () => {
  it.each(Object.entries(DURATION_MS))(
    'duration %s matches globals.css',
    (name, value) => {
      expect(css).toContain(`--duration-${name}: ${value}ms;`);
    }
  );

  it.each(Object.entries(EASE))(
    'ease %s matches globals.css',
    (name, value) => {
      expect(css).toContain(
        `--ease-${name}: cubic-bezier(${value.join(', ')});`
      );
    }
  );

  it('reveal shift matches globals.css', () => {
    expect(css).toContain(`--reveal-shift: ${REVEAL_SHIFT_PX / 16}rem;`);
  });
});
