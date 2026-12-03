# AI_WORKLOG

Журнал процесса. Время взято командой `date -Iseconds`, промпты записаны
дословно. Подробные записи лежат в `worklog/`.

## Инструменты

- Claude Code в VS Code для разработки, основная сессия на Sonnet 5.5
- агент reviewer на Sonnet для ревью диффа

## Этап 0. Основа

Старт: 2026-12-03T02:11:09+06:00. Конец работы над кодом:
2026-12-03T02:47:16+06:00.

Что сделано: проект Next.js (App Router, src, Turbopack) на pnpm 10.34.9 с
`minimumReleaseAge`, TypeScript strict с тремя дополнительными флагами, ESLint,
Prettier, Lefthook, commitlint, Vitest с Testing Library, Playwright с axe,
структура папок из CODE_STYLE.md, блок `# project` в `.gitignore`, GitHub
Actions (lint, typecheck, test, build).

Решения и отклонения:

- pnpm обновлен с 10.13.1 до 10.34.9, потому что старая версия не знает
  `minimumReleaseAge`
- Next 16.5.0 не проходил задержку свежих версий, по решению владельца взят Next
  16.4.6 без `minimumReleaseAgeExclude`
- по решению владельца оставлен `reactCompiler: true`, убраны `cacheComponents`
  и `partialPrefetching`, вместо `@tailwindcss/turbopack` стоит
  `@tailwindcss/postcss`
- глобальный css собран по разделу "Глобальные стили" из CODE_STYLE.md: `@theme`
  и `@layer base`, токены цвета временные до этапа 1
- simple-import-sort не ставит `import type` перед значениями внутри группы,
  оставлен порядок по умолчанию; добавлена группа `@/messages` после `@/data`
- страница `/` временная, текст берется из `src/messages/ru.json`

Проверки: lint, typecheck, test, build и e2e с axe проходят. Деплой на Vercel
успешен, публичная ссылка: https://glassbox-kappa.vercel.app/ (владелец
подключил репозиторий и поменял Framework Preset с Other на Next.js).

Ошибки ИИ и правки владельца: см. `worklog/001-project-foundation.json`. Этап
принят владельцем, `review`: fixed-after-review.

Этап 0 полностью закрыт. Теги: `milestone/0-foundation` (на `7813192`) и
`milestone/0-foundation-final` (на `e08cb90`, последний коммит этапа). После
тега коммитом `805bfcc` файл `commitlint.config.mjs` добавлен в игнор ESLint,
чтобы `pnpm lint` проходил без предупреждения.

## Этап 1. Основа дизайна

Старт: 2026-12-03T06:46:40+06:00. Конец работы над кодом:
2026-12-03T07:05:50+06:00. Подробная запись:
`worklog/002-design-foundation.json`.

Что сделано: владелец утвердил образец I, значения и поведение перенесены из его
кода, после чего временные образцы удалены (в git они не попадали).

- токены в `@theme` глобального CSS: цвета-роли для светлой и темной тем, один
  токен тени на семейство, радиусы, кольцо фокуса, длительности и кривые
  движения. Те же значения движения лежат в `constants/motion.ts`, тест следит,
  чтобы они не разошлись с CSS
- шрифты через next/font: Handjet (заголовки), Overpass (текст), Overpass Mono
  (промпты и номера), подмножества latin и cyrillic
- Typography с вариантами и плавной шкалой через clamp, примитивы ui на cva:
  Button (primary, secondary, ghost, ховер и нажатие как в I), Input, Field,
  Switch и Tabs на Radix, StatusBadge, SectionMark, RouteLink, Card, CodeBlock
- темы light, dark, system через next-themes, круговая анимация из точки клика
  через View Transitions API, без анимации при reduced-motion
- contexts/intl: IntlProvider, useIntl, IntlText с типизированным `MessagePath`,
  getDictionary (server-only), строки только на русском
- Lenis на уровне приложения (выключен при reduced-motion и на сенсорных),
  появление блоков через Motion inView, активная метка секции через
  IntersectionObserver, сканирование демонстрируется на CSS
- фавиконка: `icon.svg` с учетом prefers-color-scheme, `favicon.ico`, apple 180,
  иконки манифеста 192 и 512, минимальный `manifest.ts`
- страница `/design`: токены, цвета статусов, Typography, все ui-компоненты,
  демонстрация Glass mode, переключатель темы
- `pnpm contrast` (скрипт `scripts/contrast.mjs`) проверяет пары токенов на AA в
  обеих темах и поверх слоя Glass mode

Решения и отклонения:

- тема по умолчанию system, а не dark, как в образце. Менять по желанию
  владельца
- токен onAccent из образца не перенесен: текст на заливке акцента идет через
  onAccentFill, как требует DESIGN.md
- тень основной кнопки в образце и в коде не темная, а приглушенный акцент
  (accent с фоном 55 на 45), хотя DESIGN.md говорит "темная". Реализовано как в
  образце. Текст DESIGN.md стоит поправить
- заливки статусов #A8EEBB, #FFB450 и светло-синяя на светлом фоне дают контраст
  от 1.14 до 1.88 к 1, то есть ниже 3 к 1. Владелец решил оставить одинаковую
  заливку в обеих темах, поэтому границы блоков Glass mode в светлой теме
  слабые. Статус всегда дополнен иконкой и текстом, но на этапе 11 это стоит
  пересмотреть
- в тексте аннотации и в Typography есть приведения `as` для данных next-intl и
  next-themes (`dictionary.default`, theme и resolvedTheme): типы этих библиотек
  возвращают string
- ESLint: из правила naming-convention исключен `AppConfig`, потому что
  next-intl требует именно такого имени интерфейса для типизации сообщений, и
  `tmp/**` добавлен в игнор
- типы intl лежат в `src/types/intl.d.ts`, getDictionary импортируется по
  полному пути, а не из баррелей, чтобы `server-only` не попадал в клиентский
  код
- зависимости: next-themes, next-intl, class-variance-authority, clsx,
  tailwind-merge, @radix-ui/react-switch, @radix-ui/react-tabs, server-only.
  Размер бандла будет замерен на этапе 13

Проверки: lint, typecheck, test (27 тестов), build, contrast и e2e с axe (/ и
/design в светлой и темной темах) проходят. Быстрая самопроверка в Playwright
MCP на 375, 768 и 1440: нет горизонтального скролла, в консоли нет ошибок. Агент
reviewer (Sonnet) смотрел diff дважды, найденное исправлено до коммитов.

Ошибки ИИ и правки владельца: см. запись журнала. Поле `review` стоит accepted
предварительно, окончательное значение и слова владельца о том, что он нашел и
поправил, добавляются после его проверки.
