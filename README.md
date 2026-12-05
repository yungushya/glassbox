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

Цифры считаются из записей журнала при сборке, вручную они не правятся.

## Как запустить

Нужны [Node.js](https://nodejs.org) и [pnpm](https://pnpm.io) (версия pnpm
закреплена полем `packageManager` в `package.json`).

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm test
pnpm test:e2e
pnpm gen:commits
```

- `pnpm dev`: режим разработки, http://localhost:3000
- `pnpm build` и `pnpm start`: сборка и запуск собранной версии, `pnpm start`
  нужен сквозным тестам
- `pnpm test`: юнит-тесты (Vitest)
- `pnpm test:e2e`: сквозные тесты Playwright, нужна предварительная
  `pnpm build`. Для браузера может понадобиться
  `pnpm exec playwright install chromium`
- `pnpm gen:commits`: пересборка `src/data/commits.json` из истории git
- также `pnpm lint`, `pnpm typecheck`, `pnpm format:check`

## Структура проекта

```
src/app/        маршруты Next.js: один набор страниц в [locale]/ (русский без
                префикса, английский с /en), sitemap, robots, manifest
src/proxy.ts    подключение языка по правилам next-intl
src/screens/    композиции страниц
src/modules/    домены: glass, orders, landing, workflow, stack
src/components/ ui и layout
src/contexts/   обертки над next-intl и next-themes
src/data/       данные: заказы, стек, коммиты, токены, замеры
src/messages/   ru.json и en.json, все строки интерфейса
worklog/        записи журнала, по одному файлу на запись
e2e/            сквозные тесты Playwright
scripts/        генерация данных о коммитах, расчет контраста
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
- Radix UI (Dialog, Switch, Tabs), lucide-react, Sonner (тосты), Floating UI
  (позиционирование списка Select)
- Motion и GSAP для анимаций, Lenis для прокрутки
- next-intl и next-themes
- Vitest, Testing Library, Playwright, axe-core
- ESLint, Prettier, Lefthook, commitlint
- деплой статикой на Vercel

## Как проверялся результат

- юнит-тесты на чистую логику (раскладка аннотаций, фильтры, схемы, подсчет цифр
  журнала), lint, typecheck, проверка формата, сборка
- сквозные тесты Playwright: отсутствие горизонтального скролла на ключевых
  ширинах 375, 1024 и 1440 и на границе порога 1023 и 1024px с Glass mode и без,
  axe в светлой и темной теме, сценарии форм, таблицы, дашборда, Glass mode,
  темы, языка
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
- полный прогон e2e (373 теста) на четырех воркерах занимает от 5 до 7,5 минут,
  на двух около 9,5 минут. Тесты со временем (появление блоков, скорость скана
  Glass mode) на нагруженной машине могут упасть и проходят при отдельном
  запуске. Перед запуском e2e порт 3000 должен быть свободен: Playwright
  стартует свой `pnpm start` и не подхватывает чужой сервер

## Что улучшил бы

- Дизайн: дальнейшая доработка визуальной части (адаптация сводки над графиками
  на узких экранах, единые пропорции иконок, анимация счетчиков).
- Новые пользовательские сценарии помимо текущих трех (форма, таблица, дашборд).
- Более точная подсветка в Glass mode: выделять не блок целиком, а изменившиеся
  элементы внутри него (текст, кнопки), с вложенными рамками.
