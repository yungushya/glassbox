import type { Metadata } from 'next';

import { ROUTES } from '@/constants/routes';

import ru from '@/messages/ru.json';

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.home }
};

export default function HomePage() {
  return (
    <main>
      <h1>{ru.home.title}</h1>
      <p>{ru.home.motto}</p>
    </main>
  );
}
