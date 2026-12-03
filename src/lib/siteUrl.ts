import { DEFAULT_SITE_URL } from '@/constants/site';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export const resolveSiteUrl = (value: string | undefined) => {
  if (!value) return DEFAULT_SITE_URL;

  try {
    const url = new URL(value);

    if (!ALLOWED_PROTOCOLS.has(url.protocol)) return DEFAULT_SITE_URL;

    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
};

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
