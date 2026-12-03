import type { Metadata } from 'next';

import { IntlProvider } from '@/contexts/intl';
import { getDictionary } from '@/contexts/intl/helpers/getDictionary';
import { ThemeProvider } from '@/contexts/theme';

import { cn } from '@/lib/cn';
import { FONT_VARIABLES } from '@/lib/fonts';

import { DEFAULT_LOCALE } from '@/constants/intl';

import { SmoothScroll } from '@/components/layout';

import '@/styles/globals.css';
import 'lenis/dist/lenis.css';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.title,
    description: messages.meta.description
  };
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return (
    <html
      lang={DEFAULT_LOCALE}
      suppressHydrationWarning
      className={cn(FONT_VARIABLES)}
    >
      <body>
        <IntlProvider
          locale={DEFAULT_LOCALE}
          messages={messages}
        >
          <ThemeProvider>
            <SmoothScroll />
            {children}
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
}
