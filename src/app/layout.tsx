import type { Metadata } from 'next';

import { IntlProvider } from '@/contexts/intl';
import { getDictionary } from '@/contexts/intl/helpers/getDictionary';
import { ThemeProvider } from '@/contexts/theme';

import { cn } from '@/lib/cn';
import { FONT_VARIABLES } from '@/lib/fonts';
import { SITE_URL } from '@/lib/siteUrl';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { OG_IMAGE, SITE_NAME } from '@/constants/site';

import {
  buildAnnotations,
  GlassLayer,
  GlassRoot,
  GlassSwitch
} from '@/modules/glass';
import { readWorklogEntries } from '@/modules/glass/lib/readWorklog';

import {
  SiteFooter,
  SiteHeader,
  SkipLink,
  SmoothScroll
} from '@/components/layout';

import '@/styles/globals.css';
import 'lenis/dist/lenis.css';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);
  const images = [
    {
      url: OG_IMAGE.path,
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
      alt: messages.meta.ogAlt
    }
  ];

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
      default: messages.meta.title,
      template: `%s | ${SITE_NAME}`
    },
    description: messages.meta.description,
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'ru_RU',
      title: messages.meta.title,
      description: messages.meta.description,
      images
    },
    twitter: {
      card: 'summary_large_image',
      title: messages.meta.title,
      description: messages.meta.description,
      images
    }
  };
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const messages = await getDictionary(DEFAULT_LOCALE);
  const annotations = buildAnnotations(await readWorklogEntries());

  return (
    <html
      lang={DEFAULT_LOCALE}
      suppressHydrationWarning
      data-scroll-behavior='smooth'
      className={cn(FONT_VARIABLES)}
    >
      <body className='flex min-h-dvh flex-col'>
        <IntlProvider
          locale={DEFAULT_LOCALE}
          messages={messages}
        >
          <ThemeProvider>
            <SmoothScroll />

            <GlassRoot />

            <SkipLink />

            <SiteHeader actions={<GlassSwitch />} />

            {children}

            <GlassLayer annotations={annotations} />

            <SiteFooter />
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
}
