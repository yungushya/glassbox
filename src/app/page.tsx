import ru from '@/messages/ru.json';

export default function HomePage() {
  return (
    <main>
      <h1>{ru.home.title}</h1>
      <p>{ru.home.motto}</p>
    </main>
  );
}
