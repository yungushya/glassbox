import type { Metadata } from 'next';

import ru from '@/messages/ru.json';

import '@/styles/globals.css';

export const metadata: Metadata = {
  title: ru.meta.title,
  description: ru.meta.description
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ru'>
      <body>{children}</body>
    </html>
  );
}
