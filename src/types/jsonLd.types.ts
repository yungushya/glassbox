export interface IPersonJsonLdInput {
  siteUrl: string;
  name: string;
  jobTitle: string;
  sameAs: readonly string[];
}

export interface IWebSiteJsonLdInput {
  siteUrl: string;
  name: string;
  description: string;
  inLanguage: string;
  authorName: string;
}
