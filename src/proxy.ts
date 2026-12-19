import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { routing } from '@/contexts/intl/routing';

import {
  getPathLocale,
  isHiddenPath,
  MISSING_SEGMENT
} from '@/lib/hiddenPaths';

import { HIDDEN_PAGES_ENABLED } from '@/config/hiddenPages';

const handleIntl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (HIDDEN_PAGES_ENABLED || !isHiddenPath(pathname)) {
    return handleIntl(request);
  }

  const locale = getPathLocale(pathname);
  const headers = new Headers(request.headers);

  headers.set('x-next-intl-locale', locale);

  return NextResponse.rewrite(
    new URL(`/${locale}/${MISSING_SEGMENT}`, request.url),
    { request: { headers } }
  );
}

export const config = {
  matcher: ['/((?!api|_next|_vercel)[^.]*)']
};
