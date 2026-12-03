import type { Metadata } from 'next';

import { MAIN_ID } from '@/constants/navigation';
import { ROUTES } from '@/constants/routes';

import ru from '@/messages/ru.json';

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.home }
};

export default function HomePage() {
  return (
    <main id={MAIN_ID}>
      <h1>{ru.home.title}</h1>
      <p>{ru.home.motto}</p>
    </main>
  );
}
