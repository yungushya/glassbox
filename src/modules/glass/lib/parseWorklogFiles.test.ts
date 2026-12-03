import { describe, expect, it } from 'vitest';

import { parseAllWorklogFiles, parseWorklogFiles } from './parseWorklogFiles';

const json = (id: string, blockIds: string[]) =>
  JSON.stringify({
    id,
    stage: 1,
    blockIds,
    title: 't',
    author: 'ai',
    review: 'accepted',
    startedAt: 's',
    endedAt: 'e'
  });

describe('parseWorklogFiles', () => {
  it('drops invalid json, invalid entries and empty blockIds, sorts by name', () => {
    const result = parseWorklogFiles([
      { name: '002-b.json', content: json('b', ['x']) },
      { name: '001-a.json', content: json('a', ['y']) },
      { name: '003-c.json', content: '{broken' },
      { name: '004-d.json', content: json('d', []) },
      { name: '005-e.json', content: '{"id":1}' }
    ]);

    expect(result.map((e) => e.id)).toEqual(['a', 'b']);
  });
});

describe('parseAllWorklogFiles', () => {
  it('keeps entries without blockIds', () => {
    const result = parseAllWorklogFiles([
      { name: '002-b.json', content: json('b', []) },
      { name: '001-a.json', content: json('a', ['y']) },
      { name: '003-c.json', content: '{broken' }
    ]);

    expect(result.map((e) => e.id)).toEqual(['a', 'b']);
  });
});
