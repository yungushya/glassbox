import { describe, expect, it } from 'vitest';

import { buildJsonLdGraph, serializeJsonLd } from '@/lib/jsonLd';

const PERSON = {
  siteUrl: 'https://glassbox.example',
  name: 'Алик',
  jobTitle: 'Frontend-разработчик',
  sameAs: ['https://github.com/example']
};

const WEBSITE = {
  siteUrl: 'https://glassbox.example',
  name: 'Glassbox',
  description: 'Описание',
  inLanguage: 'ru',
  authorName: 'Алик'
};

describe('buildJsonLdGraph', () => {
  it('describes the site and its author in one graph', () => {
    const graph = buildJsonLdGraph(WEBSITE, PERSON);

    expect(graph['@context']).toBe('https://schema.org');
    expect(graph['@graph'].map((node) => node['@type'])).toEqual([
      'WebSite',
      'Person'
    ]);
  });

  it('links the site author to the person node by id', () => {
    const [site, person] = buildJsonLdGraph(WEBSITE, PERSON)['@graph'];

    expect(site?.author).toEqual({ '@id': person?.['@id'] });
    expect(person?.['@id']).toBe('https://glassbox.example/#author');
  });

  it('builds absolute urls from the site url', () => {
    const [site] = buildJsonLdGraph(WEBSITE, PERSON)['@graph'];

    expect(site?.url).toBe('https://glassbox.example/');
  });
});

describe('serializeJsonLd', () => {
  it('escapes angle brackets so the payload cannot close the script tag', () => {
    const output = serializeJsonLd({ text: '</script><b>' });

    expect(output).not.toContain('<');
    expect(JSON.parse(output)).toEqual({ text: '</script><b>' });
  });
});
