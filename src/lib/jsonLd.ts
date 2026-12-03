import type { IWebSiteJsonLdInput } from '@/types/jsonLd.types';

const SCHEMA_CONTEXT = 'https://schema.org';

export const buildWebSiteJsonLd = (site: IWebSiteJsonLdInput) => {
  const homeUrl = new URL('/', site.siteUrl).toString();

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    url: homeUrl,
    name: site.name,
    description: site.description,
    inLanguage: site.inLanguage
  };
};

export const serializeJsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, `${String.fromCharCode(92)}u003c`);
