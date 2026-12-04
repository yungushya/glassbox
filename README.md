# Glassbox

Glassbox is a small static web product with a Russian and an English interface.
You act as a client: pick an order, read a short brief, try the working result,
then turn on Glass mode to see how each block of the interface was made: who
wrote it, the prompt, where the AI was wrong, and what was checked and fixed.
The product itself is the demonstration of a transparent AI process. There is no
backend, all data is local and static.

Public address: https://glassbox-kappa.vercel.app/

## Что это

Девиз: «Видно насквозь». Посетитель выступает как заказчик: выбирает один из
трех заказов, читает бриф и пробует рабочий результат.

- форма заявки: React Hook Form и Zod, понятные ошибки, состояния отправки и
  успеха на экране, без сервера
- таблица с фильтрами: статичные данные, поиск, фильтры, сортировка, страницы,
  состояние в адресной строке
- мини-дашборд: карточки с цифрами, графики, переключение периода

Режим Glass mode включается кнопкой: полоса сканирования проходит по странице,
затем рядом с блоками появляются аннотации из журнала работы (автор, промпт,
время, ошибки ИИ, проверки, коммиты). Если для блока нет записи, карточка честно
пишет «нет данных».

Дополнительно: разделы AI Workflow (`/ai-workflow`) и Стек (`/stack`),
переключатели темы (светлая, темная, системная) и языка (русский, английский).

## Три причины работать с автором

Они не заявлены словами, а видны в самом продукте.

1. **Доводит до рабочего результата.** Доказательство: три рабочих заказа
   (`/orders`) и публичная ссылка выше. На лендинге блок «Что видно из данных»
   ведет к заказам.
2. **Проверяет работу ИИ, а не принимает слепо.** Доказательство: счетчики
   ошибок ИИ и исправлений из журнала на лендинге и на странице `/ai-workflow`,
   где ошибки и исправления показаны по этапам. Те же записи показывает Glass
   mode.
3. **Ведет полный цикл от идеи до публичной ссылки.** Доказательство: цифра
   времени на `/ai-workflow` с периодом коммитов и числом дней с коммитами, они
   считаются из истории git (`src/data/commits.json`).

Цифры считаются из записей журнала при сборке, вручную они не правятся.

## Как запустить

Нужны Node.js и pnpm (версия закреплена полем `packageManager` в
`package.json`).

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm test
pnpm test:e2e
pnpm check:privacy
pnpm gen:commits
```

- `pnpm dev`: режим разработки, http://localhost:3000
- `pnpm build` и `pnpm start`: сборка и запуск собранной версии, `pnpm start`
  нужен сквозным тестам
- `pnpm test`: юнит-тесты (Vitest)
- `pnpm test:e2e`: сквозные тесты Playwright, нужна предварительная
  `pnpm build`. Для браузера может понадобиться
  `pnpm exec playwright install chromium`
- `pnpm check:privacy`: поиск личных данных, контактов и служебных формулировок
  в коде, данных и журнале
- `pnpm gen:commits`: пересборка `src/data/commits.json` из истории git
- также `pnpm lint`, `pnpm typecheck`, `pnpm format:check`

## Структура проекта

```
src/app/        маршруты Next.js (тонкие page.tsx), sitemap, robots, manifest
src/screens/    композиции страниц
src/modules/    домены: glass, orders, landing, workflow, stack
src/components/ ui и layout
src/contexts/   обертки над next-intl и next-themes
src/data/       данные: заказы, стек, коммиты, токены, замеры
src/messages/   ru.json и en.json, все строки интерфейса
worklog/        записи журнала, по одному файлу на запись
e2e/            сквозные тесты Playwright
scripts/        проверка личных данных, генерация данных о коммитах
docs/           план, дизайн, продукт, протокол журнала, правила ревью
```

## AI Workflow и журнал

Страница `/ai-workflow` строится из записей `worklog/` и файлов данных:
инструменты и модели, какие задачи отдавались ИИ, ключевые промпты, проверки,
ошибки ИИ, время этапов, токены и замеры. Полный текстовый журнал лежит в
[AI_WORKLOG.md](AI_WORKLOG.md): этапы, время, распределение работы, ошибки и
исправления, способы проверки.

## Стек

Версии в `package.json`.

- Next.js (App Router, Turbopack), React с React Compiler, TypeScript (strict)
- Tailwind CSS 4, class-variance-authority, clsx, tailwind-merge
- Zustand, React Hook Form, Zod, TanStack Table, Recharts
- Radix UI (Dialog, Switch, Tabs), lucide-react
- Motion и GSAP для анимаций, Lenis для прокрутки
- next-intl и next-themes
- Vitest, Testing Library, Playwright, axe-core
- ESLint, Prettier, Lefthook, commitlint
- деплой статикой на Vercel

## Как проверялся результат

- юнит-тесты на чистую логику (раскладка аннотаций, фильтры, схемы, подсчет цифр
  журнала), lint, typecheck, проверка формата, проверка личных данных, сборка
- сквозные тесты Playwright: отсутствие горизонтального скролла на ширинах от
  375 до 1920 с Glass mode и без, axe в светлой и темной теме, сценарии форм,
  таблицы, дашборда, Glass mode, темы, языка
- Lighthouse на публичном адресе: числа с датой и методом лежат на странице
  `/ai-workflow` (раздел «Как проверялось») и в AI_WORKLOG.md
- ревью изменений отдельным агентом и ручная проверка владельцем после каждого
  этапа

## Ограничения

- бэкенда нет: форма ничего не отправляет, данные заказов моковые и статичные
- журнал ведется на русском и сокращен для показа, дословные оригиналы остались
  только в истории git; на английской версии тексты журнала остаются на языке
  оригинала
- токены посчитаны только по локальным логам одной машины, планирование в
  браузере не учтено
- замеры Lighthouse сняты с локальной машины, оценка производительности
  колеблется между прогонами
- при полном параллельном прогоне e2e под нагрузкой тесты могли падать, проходя
  по одному; локально включено два воркера. В последнем полном прогоне один тест
  из 816 (`glass-threshold.spec.ts`, режим Glass mode около порога 1024px,
  русский, темная тема) упал по нагрузке и прошел при отдельном запуске

## Что улучшил бы

Заполняет владелец.
