# Glassbox

Небольшое приложение заказов и режим Glass mode, который показывает, как был
сделан каждый блок: автор, промпт, ошибки ИИ и проверки. В приложении три заказа
(форма заявки, таблица с фильтрами, мини-дашборд), лендинг и переключатель
языка. Данные локальные и статичные, форма ничего не отправляет.

## Как запустить

Нужны [Node.js](https://nodejs.org/en/download) и
[pnpm](https://pnpm.io/installation).

Установить зависимости:

```bash
pnpm install
```

Запустить режим разработки (http://localhost:3000):

```bash
pnpm dev
```

## Команды

Production-сборка:

```bash
pnpm build
```

Запуск собранной версии:

```bash
pnpm start
```

Проверка кода (lint, typecheck и тесты параллельно):

```bash
pnpm check
```

Проверка форматирования:

```bash
pnpm format:check
```

Сквозные тесты Playwright только для затронутых файлов (порт 3000 должен быть
свободен):

```bash
pnpm e2e:affected
```

Полный прогон сквозных тестов:

```bash
pnpm test:e2e
```

## Технологии

- Next.js
- React
- TypeScript
- Tailwind CSS
- Zustand
- React Hook Form
- Zod
- Radix UI
- next-intl
- Motion
- GSAP
- Vitest
- Playwright
