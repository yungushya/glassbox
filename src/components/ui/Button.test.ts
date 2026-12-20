import { describe, expect, it } from 'vitest';

import { buttonFaceVariants } from './Button';

describe('buttonFaceVariants', () => {
  for (const variant of ['primary', 'secondary', 'link'] as const) {
    it(`gives the ${variant} variant horizontal padding from the scale`, () => {
      const classes = buttonFaceVariants({ variant }).split(' ');

      expect(classes.some((name) => /^px-\d+(\.\d+)?$/.test(name))).toBe(true);
      expect(classes).not.toContain('px-0');
    });
  }
});
