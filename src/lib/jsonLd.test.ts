import { describe, expect, it } from 'vitest';

import { buildWebSiteJsonLd, serializeJsonLd } from '@/lib/jsonLd';

const WEBSITE = {
  siteUrl: 'https://glassbox.example',
  name: 'Glassbox',
  description: 'Описание',
  inLanguage: 'ru'
};

describe('buildWebSiteJsonLd', () => {
  it('describes the site as a WebSite node', () => {
    const node = buildWebSiteJsonLd(WEBSITE);

    expect(node['@context']).toBe('https://schema.org');
    expect(node['@type']).toBe('WebSite');
    expect(node.name).toBe('Glassbox');
    expect(node.inLanguage).toBe('ru');
  });

  it('builds absolute urls from the site url', () => {
    const node = buildWebSiteJsonLd(WEBSITE);

    expect(node.url).toBe('https://glassbox.example/');
    expect(node['@id']).toBe('https://glassbox.example/#website');
  });

  it('carries no information about a person', () => {
    const node = buildWebSiteJsonLd(WEBSITE);

    expect(Object.keys(node)).not.toContain('author');
    expect(JSON.stringify(node)).not.toContain('Person');
  });
});

describe('serializeJsonLd', () => {
  it('escapes angle brackets so the payload cannot close the script tag', () => {
    const output = serializeJsonLd({ text: '</script><b>' });

    expect(output).not.toContain('<');
    expect(JSON.parse(output)).toEqual({ text: '</script><b>' });
  });
});
