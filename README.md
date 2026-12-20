# Glassbox

Девиз: «Видно насквозь».

Glassbox это демонстрационный проект: небольшое приложение заказов, собранное с
помощью ИИ, и режим Glass mode, который показывает, что и как делал ИИ.
Посетитель выступает как заказчик: выбирает заказ, читает бриф и пробует рабочий
результат. Затем включает Glass mode, и полоса сканирования проходит по
странице, а рядом с блоками появляются аннотации из журнала работы: автор,
промпт, время, ошибки ИИ, проверки и коммиты. Если для блока нет записи,
карточка пишет «нет данных».

Публичный адрес: https://glassbox-kappa.vercel.app/

## Что внутри

- лендинг с описанием проекта
- три заказа: форма заявки, таблица с фильтрами и мини-дашборд
- Glass mode: сканирование страницы и аннотации к блокам
- переключатель языка: русский и английский

Бэкенда нет. Все данные локальные и статичные, форма ничего не отправляет. Числа
в аннотациях и сводках считаются из записей журнала при сборке.

## Как запустить

Нужны [Node.js](https://nodejs.org/en/download) и
[pnpm](https://pnpm.io/installation). Версия pnpm закреплена полем
`packageManager` в `package.json`.

```bash
pnpm install
pnpm dev
```

Адрес в режиме разработки: http://localhost:3000.

Для сквозных тестов браузер может потребоваться установить отдельно:
`pnpm exec playwright install chromium`.

## Команды

| Команда             | Что делает                                                         |
| ------------------- | ------------------------------------------------------------------ |
| `pnpm dev`          | режим разработки                                                   |
| `pnpm build`        | production-сборка                                                  |
| `pnpm start`        | запуск собранной версии                                            |
| `pnpm lint`         | ESLint                                                             |
| `pnpm typecheck`    | генерация типов Next.js и проверка TypeScript                      |
| `pnpm test`         | юнит-тесты (Vitest)                                                |
| `pnpm check`        | lint, typecheck и тесты параллельно                                |
| `pnpm e2e:affected` | сквозные тесты Playwright только для затронутых изменениями файлов |
| `pnpm test:e2e`     | полный прогон сквозных тестов Playwright                           |
| `pnpm format:check` | проверка форматирования Prettier                                   |
| `pnpm gen:commits`  | пересборка `src/data/commits.json` из истории git                  |

Сквозные тесты запускают собственный `pnpm start`, поэтому порт 3000 перед
запуском должен быть свободен. Сборка перед ними пропускается автоматически,
если исходники не менялись (`FORCE_BUILD=1` пересобирает принудительно).

## Технологии

Версии указаны в `package.json`.

- Next.js (App Router, Turbopack), React с React Compiler, TypeScript (strict)
- Tailwind CSS 4, class-variance-authority, clsx, tailwind-merge
- Zustand, React Hook Form, Zod, TanStack Table, Recharts
- Radix UI (Dialog, Switch, Tabs), lucide-react, Sonner, Floating UI
- Motion и GSAP для анимаций, Lenis для прокрутки
- next-intl для локализации
- Vitest, Testing Library, Playwright, axe-core
- ESLint, Prettier, Lefthook, commitlint
- деплой статикой на Vercel

## Структура

```
src/app/        маршруты Next.js: один набор страниц в [locale]/
src/proxy.ts    подключение языка по правилам next-intl
src/screens/    композиции страниц
src/modules/    домены: glass, orders, landing и другие
src/components/ ui и layout
src/contexts/   обертка над next-intl
src/data/       данные: заказы, коммиты, замеры
src/messages/   ru.json и en.json, все строки интерфейса
src/styles/     глобальные стили и токены дизайн-системы
worklog/        записи журнала, по одному файлу на запись
e2e/            сквозные тесты Playwright
scripts/        вспомогательные скрипты (проверки, данные о коммитах)
docs/           план, дизайн, продукт, протокол журнала, правила ревью
```

Полный текстовый журнал работы: [AI_WORKLOG.md](AI_WORKLOG.md).

## Политика проверок

- перед коммитом: lint и форматирование через хуки Lefthook, сообщения коммитов
  проверяет commitlint
- на промежуточных шагах: `pnpm check` и `pnpm e2e:affected`
- в конце этапа: lint, typecheck, test и build
- перед релизом и на этапе чистки: полный прогон `pnpm test:e2e`

## CI

Workflow GitHub Actions (`.github/workflows/ci.yml`) на push в `main` и на pull
request выполняет `pnpm lint`, `pnpm typecheck`, `pnpm test` и `pnpm build` на
Node.js 22. Сквозных тестов Playwright в CI нет, их запускают локально.

## Ограничения

- бэкенда нет: форма ничего не отправляет, данные заказов статичные
- журнал ведется на русском и сокращен для показа, дословные оригиналы остались
  только в истории git; в английской версии тексты журнала остаются на языке
  оригинала
