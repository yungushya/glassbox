import type {
  IPersonJsonLdInput,
  IWebSiteJsonLdInput
} from '@/types/jsonLd.types';

const SCHEMA_CONTEXT = 'https://schema.org';

type TJsonLdNode = Record<string, unknown> & { '@type': string };

export const buildJsonLdGraph = (
  site: IWebSiteJsonLdInput,
  person: IPersonJsonLdInput
) => {
  const homeUrl = new URL('/', site.siteUrl).toString();
  const personId = `${homeUrl}#author`;

  const webSite: TJsonLdNode = {
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    url: homeUrl,
    name: site.name,
    description: site.description,
    inLanguage: site.inLanguage,
    author: { '@id': personId }
  };

  const personNode: TJsonLdNode = {
    '@type': 'Person',
    '@id': personId,
    name: person.name,
    jobTitle: person.jobTitle,
    url: homeUrl,
    sameAs: person.sameAs
  };

  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [webSite, personNode]
  };
};

export const serializeJsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, `${String.fromCharCode(92)}u003c`);
