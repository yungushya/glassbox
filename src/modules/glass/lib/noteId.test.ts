import { describe, expect, it } from 'vitest';

import { getNoteId } from './noteId';

describe('getNoteId', () => {
  it('prefixes block id', () => {
    expect(getNoteId('hero')).toBe('glass-note-hero');
  });
});
