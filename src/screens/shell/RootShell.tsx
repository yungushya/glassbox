import type { ReactNode } from 'react';

import { IntlProvider } from '@/contexts/intl';
import { getDictionary } from '@/contexts/intl/helpers/getDictionary';
import { ThemeProvider } from '@/contexts/theme';

import { cn } from '@/lib/cn';
import { FONT_VARIABLES } from '@/lib/fonts';

import type { TLocale } from '@/types/intl';

import {
  buildAnnotations,
  GlassLayer,
  GlassRoot,
  GlassToggle
} from '@/modules/glass';
import { readWorklogEntries } from '@/modules/glass/lib/readWorklog';

import {
  PosterCursor,
  SiteFooter,
  SiteHeader,
  SkipLink,
  SmoothScroll
} from '@/components/layout';
import { IconDefaults, Toaster } from '@/components/ui';

import '@/styles/globals.css';
import 'lenis/dist/lenis.css';

interface IRootShellProps {
  locale: TLocale;
  children: ReactNode;
}

export const RootShell = async ({ locale, children }: IRootShellProps) => {
  const messages = await getDictionary(locale);
  const annotations = buildAnnotations(await readWorklogEntries());

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior='smooth'
      className={cn(FONT_VARIABLES)}
    >
      <body className='flex min-h-dvh flex-col'>
        <IntlProvider
          locale={locale}
          messages={messages}
        >
          <ThemeProvider>
            <IconDefaults>
              <SmoothScroll />

              <PosterCursor />

              <GlassRoot />

              <SkipLink />

              <SiteHeader actions={<GlassToggle />} />

              {children}

              <GlassLayer annotations={annotations} />

              <Toaster />

              <SiteFooter />
            </IconDefaults>
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
};
